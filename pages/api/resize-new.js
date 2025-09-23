import { NextApiRequest, NextApiResponse } from 'next';
import { IncomingForm } from 'formidable';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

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
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync('./uploads')) {
      fs.mkdirSync('./uploads', { recursive: true });
    }

    const [fields, files] = await form.parse(req);
    
    inputFile = files.file[0].filepath;
    originalName = files.file[0].originalFilename;
    const aspectRatio = Array.isArray(fields.aspectRatio) ? fields.aspectRatio[0] : fields.aspectRatio;
    const cropMethod = Array.isArray(fields.cropMethod) ? fields.cropMethod[0] : fields.cropMethod;
    
    console.log('=== NEW RESIZE API ===');
    console.log('Processing video resize:', originalName);
    console.log('Aspect Ratio:', aspectRatio);
    console.log('Crop Method:', cropMethod);

    // Define aspect ratio dimensions
    const aspectRatios = {
      '16:9': { width: 1920, height: 1080 },
      '9:16': { width: 1080, height: 1920 },
      '1:1': { width: 1080, height: 1080 },
      '4:3': { width: 1440, height: 1080 },
      '21:9': { width: 2560, height: 1080 }
    };

    const targetDimensions = aspectRatios[aspectRatio];
    if (!targetDimensions) {
      return res.status(400).json({ error: "Invalid aspect ratio" });
    }

    const outputFile = path.join("./uploads", `resized_${Date.now()}.mp4`);
    const { width, height } = targetDimensions;

    // Build simple, reliable FFmpeg command
    let command;
    
    if (cropMethod === 'center') {
      command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih" -c:v libx264 -crf 23 -preset fast -c:a copy -movflags +faststart "${outputFile}"`;
    } else if (cropMethod === 'left') {
      command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:0:0" -c:v libx264 -crf 23 -preset fast -c:a copy -movflags +faststart "${outputFile}"`;
    } else if (cropMethod === 'right') {
      command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:iw-ih*${width/height}:0" -c:v libx264 -crf 23 -preset fast -c:a copy -movflags +faststart "${outputFile}"`;
    } else {
      command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih" -c:v libx264 -crf 23 -preset fast -c:a copy -movflags +faststart "${outputFile}"`;
    }

    console.log('FFmpeg command:', command);

    // Execute FFmpeg command with no timeout
    await execAsync(command, { timeout: 0 });

    // Check if output file was created
    if (!fs.existsSync(outputFile)) {
      throw new Error("Failed to create resized video");
    }

    console.log('Video resized successfully:', outputFile);

    // Set response headers for file download
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', `attachment; filename="resized_${originalName}"`);

    // Stream the file to the client
    const fileStream = fs.createReadStream(outputFile);
    fileStream.pipe(res);

    // Clean up files after streaming
    fileStream.on('end', () => {
      try {
        // Clean up input file
        if (fs.existsSync(inputFile)) {
          fs.unlinkSync(inputFile);
        }
        // Clean up output file
        if (fs.existsSync(outputFile)) {
          fs.unlinkSync(outputFile);
        }
        console.log('Files cleaned up successfully');
      } catch (cleanupError) {
        console.error('Error cleaning up files:', cleanupError);
      }
    });

    fileStream.on('error', (error) => {
      console.error('File stream error:', error);
      res.end();
    });

  } catch (error) {
    console.error('=== RESIZE ERROR ===');
    console.error('Error processing video resize:', error);
    
    // Clean up any remaining files
    try {
      if (inputFile && fs.existsSync(inputFile)) {
        fs.unlinkSync(inputFile);
      }
    } catch (cleanupError) {
      console.error('Error cleaning up input file:', cleanupError);
    }

    // Check for specific disk space error
    if (error.code === 'ENOSPC') {
      return res.status(507).json({ 
        error: "Insufficient disk space. Please free up space on your device and try again.",
        code: "ENOSPC"
      });
    }

    res.status(500).json({ 
      error: error.message || "Failed to resize video" 
    });
  }
}
