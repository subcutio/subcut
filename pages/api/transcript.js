import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";
import OpenAI from "openai";
import { File } from "node:buffer";

// Polyfill File constructor for OpenAI SDK
globalThis.File = File;

const execAsync = promisify(exec);

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const form = new IncomingForm({
    uploadDir: "./uploads",
    keepExtensions: true,
    maxFileSize: 10 * 1024 * 1024 * 1024, // 10GB
  });

  let inputFile;
  let originalName;

  try {
    const [fields, files] = await form.parse(req);
    const { language } = fields;
    const file = files.file[0];
    
    inputFile = file.filepath;
    originalName = file.originalFilename;

    console.log(`Processing transcript generation: ${originalName} Language: ${language}`);

    // Initialize OpenAI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Step 1: Extract audio for transcription
    const audioFile = path.join("./uploads", `audio_${Date.now()}.mp3`);
    const audioCommand = `ffmpeg -i "${inputFile}" -vn -acodec mp3 -ar 16000 -ac 1 "${audioFile}"`;
    
    console.log("Extracting audio...");
    await execAsync(audioCommand, { timeout: 0 }); // No timeout

    // Step 2: Get video duration
    const durationCommand = `ffprobe -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputFile}"`;
    const { stdout: durationOutput } = await execAsync(durationCommand, { timeout: 0 }); // No timeout
    const duration = parseFloat(durationOutput.trim());

    // Step 3: Transcribe audio using Whisper
    console.log("Transcribing audio...");
    const audioBuffer = fs.readFileSync(audioFile);
    const audioFileForOpenAI = new File([audioBuffer], "audio.mp3", { type: "audio/mpeg" });
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFileForOpenAI,
      model: "whisper-1",
      language: language === 'auto' ? undefined : language,
      response_format: "text",
    });

    // Step 4: Calculate word count
    const wordCount = transcription.split(/\s+/).filter(word => word.length > 0).length;

    // Step 5: Format duration
    const formatTime = (seconds) => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = Math.floor(seconds % 60);
      
      if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
      } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
      } else {
        return `${secs}s`;
      }
    };

    const results = {
      transcript: transcription,
      language: language === 'auto' ? 'Auto-detected' : language,
      duration: formatTime(duration),
      wordCount: wordCount,
      fileName: originalName
    };

    // Cleanup
    if (fs.existsSync(audioFile)) {
      fs.unlinkSync(audioFile);
    }

    console.log(`Transcript generation completed: ${wordCount} words, ${formatTime(duration)} duration`);

    return res.status(200).json(results);

  } catch (error) {
    console.error("Error processing transcript generation:", error);
    
    // Cleanup on error
    if (inputFile && fs.existsSync(inputFile)) {
      try {
        fs.unlinkSync(inputFile);
      } catch (cleanupError) {
        console.error("Error cleaning up input file:", cleanupError);
      }
    }
    
    return res.status(500).json({ 
      error: "Failed to generate transcript", 
      details: error.message 
    });
  }
}
