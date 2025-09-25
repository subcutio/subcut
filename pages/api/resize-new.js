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

// Helper function to format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
    
    inputFile = files.video[0].filepath;
    originalName = files.video[0].originalFilename;
    const size = Array.isArray(fields.size) ? fields.size[0] : fields.size;
    const mode = Array.isArray(fields.mode) ? fields.mode[0] : fields.mode;
    
    console.log('=== VIDEO RESIZER API ===');
    console.log('Processing video resize:', originalName);
    console.log('Target Size:', size);
    console.log('Resize Mode:', mode);

    // Parse the size (e.g., "1920x1080")
    const [width, height] = size.split('x').map(Number);
    if (!width || !height) {
      return res.status(400).json({ error: "Invalid size format. Use format like '1920x1080'" });
    }

    const outputFile = path.join("./uploads", `resized_${Date.now()}.mp4`);

    // Build FFmpeg command based on resize mode
    let command;
    
    if (mode === 'crop') {
      // Crop mode: Aggressive crop for true full-screen
      command = `ffmpeg -i "${inputFile}" -vf "scale=${width}:${height}:force_original_aspect_ratio=increase:force_divisible_by=2,crop=${width}:${height}" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.0 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 44100 -movflags +faststart "${outputFile}"`;
    } else {
      // Scale mode: Fit video to target size (may add black bars) - QuickTime compatible
      command = `ffmpeg -i "${inputFile}" -vf "scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:black" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.0 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 44100 -movflags +faststart "${outputFile}"`;
    }

    console.log('FFmpeg command:', command);

    // Execute FFmpeg command with no timeout
    await execAsync(command, { timeout: 0 });

    // Check if output file was created
    if (!fs.existsSync(outputFile)) {
      throw new Error("Failed to create resized video");
    }

    console.log('Video resized successfully:', outputFile);

    // Get file stats
    const stats = fs.statSync(outputFile);
    const filename = path.basename(outputFile);

    console.log('Generated filename:', filename);
    console.log('Output file path:', outputFile);
    console.log('File exists:', fs.existsSync(outputFile));

    // Return JSON response with download URL
    res.status(200).json({
      success: true,
      message: "Video resized successfully",
      filename: filename,
      size: stats.size,
      sizeFormatted: formatFileSize(stats.size),
      downloadUrl: `/api/download-resize?file=${encodeURIComponent(filename)}`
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
