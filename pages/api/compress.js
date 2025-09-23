import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";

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
    
    // Get compression settings from form data
    const compressionLevel = Array.isArray(fields.compressionLevel) ? fields.compressionLevel[0] : fields.compressionLevel || 'medium';
    const targetSize = Array.isArray(fields.targetSize) ? fields.targetSize[0] : fields.targetSize || '';
    const quality = Array.isArray(fields.quality) ? fields.quality[0] : fields.quality || 'high';
    
    console.log('Processing video compression for:', originalName);
    console.log('Compression settings:', { compressionLevel, targetSize, quality });

    // Generate output filename
    const outputFile = path.join("./uploads", `compressed_${Date.now()}.mp4`);
    
    // Build ffmpeg command based on compression settings
    let ffmpegCommand = `ffmpeg -i "${inputFile}"`;
    
    // Set video codec and quality based on compression level
    switch (compressionLevel) {
      case 'light':
        ffmpegCommand += ' -c:v libx264 -crf 23 -preset medium';
        break;
      case 'medium':
        ffmpegCommand += ' -c:v libx264 -crf 28 -preset medium';
        break;
      case 'high':
        ffmpegCommand += ' -c:v libx264 -crf 32 -preset fast';
        break;
      case 'maximum':
        ffmpegCommand += ' -c:v libx264 -crf 35 -preset fast';
        break;
      default:
        ffmpegCommand += ' -c:v libx264 -crf 28 -preset medium';
    }
    
    // Set audio codec
    ffmpegCommand += ' -c:a aac -b:a 128k';
    
    // Apply quality preset adjustments
    switch (quality) {
      case 'high':
        ffmpegCommand += ' -maxrate 5M -bufsize 10M';
        break;
      case 'medium':
        ffmpegCommand += ' -maxrate 3M -bufsize 6M';
        break;
      case 'low':
        ffmpegCommand += ' -maxrate 1.5M -bufsize 3M';
        break;
      case 'ultra-low':
        ffmpegCommand += ' -maxrate 800k -bufsize 1.6M -s 854x480';
        break;
    }
    
    // Add target size constraint if specified
    if (targetSize) {
      const sizeInMB = parseFloat(targetSize.replace(/[^\d.]/g, ''));
      if (sizeInMB > 0) {
        const sizeInBytes = sizeInMB * 1024 * 1024;
        ffmpegCommand += ` -fs ${sizeInBytes}`;
      }
    }
    
    // Add output file
    ffmpegCommand += ` "${outputFile}"`;
    
    console.log('Running ffmpeg command:', ffmpegCommand);
    
    // Execute compression
    await execAsync(ffmpegCommand, { timeout: 0 }); // No timeout
    
    // Check if output file was created
    if (!fs.existsSync(outputFile)) {
      throw new Error('Failed to compress video');
    }
    
    const outputStats = fs.statSync(outputFile);
    console.log(`Compressed video created: ${outputFile}, size: ${outputStats.size} bytes`);
    
    // Get original file size for comparison
    const originalStats = fs.statSync(inputFile);
    const compressionRatio = ((originalStats.size - outputStats.size) / originalStats.size * 100).toFixed(1);
    
    console.log(`Compression ratio: ${compressionRatio}% reduction`);

    // Set correct headers for video file download
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", "attachment; filename=compressed_video.mp4");
    res.setHeader("Content-Length", outputStats.size);
    
    // Stream the compressed video file
    const fileStream = fs.createReadStream(outputFile);
    fileStream.pipe(res);

    // Cleanup files after download
    fileStream.on('end', () => {
      try {
        fs.unlinkSync(inputFile);
        fs.unlinkSync(outputFile);
        console.log('Files cleaned up successfully');
      } catch (cleanupError) {
        console.error('Error during cleanup:', cleanupError);
      }
    });

    fileStream.on('error', (error) => {
      console.error('Error streaming compressed video:', error);
      try {
        fs.unlinkSync(inputFile);
        fs.unlinkSync(outputFile);
      } catch (cleanupError) {
        console.error('Error during cleanup:', cleanupError);
      }
    });

  } catch (error) {
    console.error('Error compressing video:', error);
    res.status(500).json({ error: error.message || "Failed to compress video" });
  }
}
