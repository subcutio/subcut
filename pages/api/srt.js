import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";
import OpenAI from "openai";
import { File } from "node:buffer";
import archiver from "archiver";

// Set global File for OpenAI SDK compatibility
globalThis.File = File;

const execAsync = promisify(exec);

export const config = {
  api: { 
    bodyParser: false,
    responseLimit: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const form = new IncomingForm({ 
      uploadDir: "./uploads", 
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024 * 1024, // 10GB limit
      allowEmptyFiles: false,
    });
    
    const [fields, files] = await form.parse(req);
    
    const inputFile = files.file[0].filepath;
    const originalName = files.file[0].originalFilename;
    
    // Get language from form data
    const language = Array.isArray(fields.language) ? fields.language[0] : fields.language || 'en';
    
    console.log('Processing SRT generation for:', originalName, 'Language:', language);

    // Extract audio from video
    const audioFile = path.join("./uploads", `audio_${Date.now()}.mp3`);
    
    // Extract audio from video - using MP3 format which Whisper prefers
    const extractCommand = `ffmpeg -i "${inputFile}" -vn -acodec mp3 -ar 16000 -ac 1 -b:a 128k "${audioFile}"`;
    console.log('Extracting audio:', extractCommand);
    await execAsync(extractCommand);
    
    // Check if audio file was created and has content
    if (!fs.existsSync(audioFile)) {
      throw new Error('Failed to extract audio from video');
    }
    
    const audioStats = fs.statSync(audioFile);
    if (audioStats.size === 0) {
      throw new Error('Extracted audio file is empty');
    }
    
    console.log(`Audio file created: ${audioFile}, size: ${audioStats.size} bytes`);

    // Generate SRT using OpenAI Whisper
    const srtFile = path.join("./uploads", `subtitles_${Date.now()}.srt`);
    
    try {
      // Initialize OpenAI client
      const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });

      console.log('Calling OpenAI Whisper API...');
      console.log('API Key present:', !!process.env.OPENAI_API_KEY);
      console.log('Audio file size:', audioStats.size);

      // Create a File object from the audio file for OpenAI SDK
      const audioBuffer = fs.readFileSync(audioFile);
      const audioFileObject = new File([audioBuffer], 'audio.mp3', { type: 'audio/mp3' });

      // Call Whisper API using the official SDK
      const transcription = await openai.audio.transcriptions.create({
        file: audioFileObject,
        model: 'whisper-1',
        response_format: 'srt',
        language: language,
      });

      console.log('Transcription received, length:', transcription.length);
      fs.writeFileSync(srtFile, transcription);
      
    } catch (whisperError) {
      console.error('Whisper API error:', whisperError);
      
      // Fallback: Create a placeholder SRT file with instructions
      const fallbackContent = `1
00:00:00,000 --> 00:00:05,000
[Transcription failed - API key needed]

2
00:00:05,000 --> 00:00:10,000
[To enable real transcription:]

3
00:00:10,000 --> 00:00:15,000
[1. Get OpenAI API key from openai.com]

4
00:00:15,000 --> 00:00:20,000
[2. Add OPENAI_API_KEY to your .env file]

5
00:00:20,000 --> 00:00:25,000
[3. Restart the server]

6
00:00:25,000 --> 00:00:30,000
[Audio extracted successfully - ready for processing]`;
      
      fs.writeFileSync(srtFile, fallbackContent);
    }

    console.log(`SRT file generated: ${srtFile}`);

    // Set correct headers for SRT file download
    res.setHeader("Content-Type", "text/srt");
    res.setHeader("Content-Disposition", "attachment; filename=output.srt");
    
    // Stream the SRT file
    const fileStream = fs.createReadStream(srtFile);
    fileStream.pipe(res);

    // Cleanup files after download
    fileStream.on('end', () => {
      try {
        fs.unlinkSync(inputFile);
        fs.unlinkSync(audioFile);
        fs.unlinkSync(srtFile);
        console.log('Files cleaned up successfully');
      } catch (cleanupError) {
        console.error('Error during cleanup:', cleanupError);
      }
    });

    fileStream.on('error', (error) => {
      console.error('Error streaming SRT file:', error);
      try {
        fs.unlinkSync(inputFile);
        fs.unlinkSync(audioFile);
        fs.unlinkSync(srtFile);
      } catch (cleanupError) {
        console.error('Error during cleanup:', cleanupError);
      }
    });

  } catch (error) {
    console.error('Error generating SRT:', error);
    res.status(500).json({ error: error.message || "Failed to generate SRT file" });
  }
}