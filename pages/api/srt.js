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

// Configuration for subtitle formatting
const DEFAULT_MAX_CHARS = 32; // Default character limit per line
const DEFAULT_MODEL = 'whisper-1'; // Default Whisper model

/**
 * Split text into lines with character limit
 * @param {string} text - The text to split
 * @param {number} maxChars - Maximum characters per line
 * @returns {Array} Array of text lines
 */
function splitTextIntoLines(text, maxChars = DEFAULT_MAX_CHARS) {
  if (!text || text.length <= maxChars) {
    return [text];
  }

  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    // If adding this word would exceed the limit
    if (currentLine.length + word.length + 1 > maxChars) {
      // If current line is not empty, add it to lines
      if (currentLine.trim()) {
        lines.push(currentLine.trim());
        currentLine = word;
      } else {
        // If word itself is longer than maxChars, split it
        if (word.length > maxChars) {
          lines.push(word.substring(0, maxChars));
          currentLine = word.substring(maxChars);
        } else {
          currentLine = word;
        }
      }
    } else {
      // Add word to current line
      currentLine += (currentLine ? ' ' : '') + word;
    }
  }

  // Add the last line if it's not empty
  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  return lines;
}

/**
 * Parse SRT content and reformat with character limits
 * @param {string} srtContent - Original SRT content
 * @param {number} maxChars - Maximum characters per line
 * @returns {string} Reformatted SRT content
 */
function reformatSrtWithCharacterLimit(srtContent, maxChars = DEFAULT_MAX_CHARS) {
  const blocks = srtContent.split('\n\n').filter(block => block.trim());
  const reformattedBlocks = [];
  let subtitleNumber = 1;

  for (const block of blocks) {
    const lines = block.trim().split('\n');
    if (lines.length < 3) continue; // Skip invalid blocks

    const number = lines[0];
    const timestamp = lines[1];
    const text = lines.slice(2).join(' ').trim();

    // Parse timestamp
    const timestampMatch = timestamp.match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);
    if (!timestampMatch) continue;

    const startTime = timestampMatch[1];
    const endTime = timestampMatch[2];

    // Convert timestamps to milliseconds for easier calculation
    const startMs = timeToMs(startTime);
    const endMs = timeToMs(endTime);
    const duration = endMs - startMs;

    // Split text into lines
    const textLines = splitTextIntoLines(text, maxChars);

    if (textLines.length === 1) {
      // Single line - keep original timing
      reformattedBlocks.push(`${subtitleNumber}\n${timestamp}\n${textLines[0]}`);
      subtitleNumber++;
    } else {
      // Multiple lines - distribute time evenly
      const timePerLine = duration / textLines.length;

      for (let i = 0; i < textLines.length; i++) {
        const lineStartMs = startMs + (i * timePerLine);
        const lineEndMs = startMs + ((i + 1) * timePerLine);

        const lineStartTime = msToTime(lineStartMs);
        const lineEndTime = msToTime(lineEndMs);

        reformattedBlocks.push(`${subtitleNumber}\n${lineStartTime} --> ${lineEndTime}\n${textLines[i]}`);
        subtitleNumber++;
      }
    }
  }

  return reformattedBlocks.join('\n\n') + '\n';
}

/**
 * Convert SRT timestamp to milliseconds
 * @param {string} timeStr - Time string in format HH:MM:SS,mmm
 * @returns {number} Milliseconds
 */
function timeToMs(timeStr) {
  const [time, ms] = timeStr.split(',');
  const [hours, minutes, seconds] = time.split(':').map(Number);
  return (hours * 3600 + minutes * 60 + seconds) * 1000 + parseInt(ms);
}

/**
 * Convert milliseconds to SRT timestamp
 * @param {number} ms - Milliseconds
 * @returns {string} Time string in format HH:MM:SS,mmm
 */
function msToTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const milliseconds = Math.floor(ms % 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
}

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
    
    // Get parameters from form data
    const language = Array.isArray(fields.language) ? fields.language[0] : fields.language || 'en';
    const maxChars = parseInt(Array.isArray(fields.maxChars) ? fields.maxChars[0] : fields.maxChars) || DEFAULT_MAX_CHARS;
    const model = Array.isArray(fields.model) ? fields.model[0] : fields.model || DEFAULT_MODEL;
    
    console.log('Processing SRT generation for:', originalName, 'Language:', language, 'Max chars:', maxChars, 'Model:', model);

    // Extract audio from video
    const audioFile = path.join("./uploads", `audio_${Date.now()}.mp3`);
    
    // Extract audio from video - using MP3 format which Whisper prefers
    const extractCommand = `ffmpeg -i "${inputFile}" -vn -acodec mp3 -ar 16000 -ac 1 -b:a 128k "${audioFile}"`;
    console.log('Extracting audio:', extractCommand);
    await execAsync(extractCommand, { timeout: 0 }); // No timeout
    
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
        model: model,
        response_format: 'srt',
        language: language,
      });

      console.log('Transcription received, length:', transcription.length);
      
      // Reformat SRT with character limits
      const reformattedSrt = reformatSrtWithCharacterLimit(transcription, maxChars);
      console.log('SRT reformatted with character limit:', maxChars);
      
      fs.writeFileSync(srtFile, reformattedSrt);
      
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