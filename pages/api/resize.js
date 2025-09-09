import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";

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
    
    inputFile = files.file[0].filepath;
    originalName = files.file[0].originalFilename;
    const aspectRatio = Array.isArray(fields.aspectRatio) ? fields.aspectRatio[0] : fields.aspectRatio;
    const cropMethod = Array.isArray(fields.cropMethod) ? fields.cropMethod[0] : fields.cropMethod;
    
    console.log('Processing video resize:', originalName, 'Aspect Ratio:', aspectRatio, 'Crop Method:', cropMethod);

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

    // Build FFmpeg command based on crop method
    let command;
    const { width, height } = targetDimensions;

    switch (cropMethod) {
      case 'center':
        // Center crop - crops from the center (HIGH QUALITY, COMPATIBLE)
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      case 'left':
        // Left side crop (HIGH QUALITY, COMPATIBLE)
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:0:0" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      case 'right':
        // Right side crop (HIGH QUALITY, COMPATIBLE)
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:iw-ih*${width/height}:0" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      case 'smart':
        // Smart center - slightly better centering (HIGH QUALITY, COMPATIBLE)
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:iw/2-ih*${width/height}/2:0" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      default:
        return res.status(400).json({ error: "Invalid crop method" });
    }

    console.log('FFmpeg command:', command);

    // Execute FFmpeg command
    await execAsync(command);

    // Check if output file was created
    if (!fs.existsSync(outputFile)) {
      throw new Error("Failed to create resized video");
    }

    // Set response headers for file download
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', `attachment; filename="resized_${originalName}"`);

    // Stream the file to the client
    const fileStream = fs.createReadStream(outputFile);
    fileStream.pipe(res);

    // Clean up files after streaming
    fileStream.on('end', () => {
      try {
        fs.unlinkSync(inputFile);
        fs.unlinkSync(outputFile);
        console.log('Files cleaned up successfully');
      } catch (cleanupError) {
        console.error('Error cleaning up files:', cleanupError);
      }
    });

  } catch (error) {
    console.error('Error processing video resize:', error);
    
    // Clean up any remaining files
    try {
      if (inputFile) {
        fs.unlinkSync(inputFile);
      }
    } catch (cleanupError) {
      console.error('Error cleaning up input file:', cleanupError);
    }

    res.status(500).json({ 
      error: error.message || "Failed to resize video" 
    });
  }
}
