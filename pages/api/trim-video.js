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

// Helper function to convert time to seconds
const timeToSeconds = (timeString) => {
  const parts = timeString.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid time format. Use HH:MM:SS');
  }
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  const seconds = parseInt(parts[2], 10);
  
  if (isNaN(hours) || isNaN(minutes) || isNaN(seconds)) {
    throw new Error('Invalid time format. Use HH:MM:SS');
  }
  
  return hours * 3600 + minutes * 60 + seconds;
};

// Helper function to format duration
const formatDuration = (seconds) => {
  if (!seconds) return 'Unknown';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }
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
    const trimRangesData = Array.isArray(fields.trimRanges) ? fields.trimRanges[0] : fields.trimRanges;
    
    console.log('=== VIDEO TRIMMER API ===');
    console.log('Processing video trim:', originalName);
    console.log('Trim Ranges:', trimRangesData);

    // Parse trim ranges with error handling
    let trimRanges;
    try {
      trimRanges = JSON.parse(trimRangesData);
    } catch (error) {
      console.error('Error parsing trim ranges:', error);
      return res.status(400).json({ 
        error: "Invalid trim ranges format", 
        details: "Please provide valid JSON for trim ranges" 
      });
    }
    
    // Validate all trim ranges
    for (const range of trimRanges) {
      const startSeconds = timeToSeconds(range.start);
      const endSeconds = timeToSeconds(range.end);
      
      if (startSeconds >= endSeconds) {
        return res.status(400).json({ error: `Start time must be before end time for clip ${range.id}` });
      }
    }

    // Create output directory for multiple clips
    const timestamp = Date.now();
    const outputDir = path.join("./uploads", `trimmed_${timestamp}`);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const results = [];
    let totalDuration = 0;

    // Process each trim range
    for (let i = 0; i < trimRanges.length; i++) {
      const range = trimRanges[i];
      const startSeconds = timeToSeconds(range.start);
      const endSeconds = timeToSeconds(range.end);
      const duration = endSeconds - startSeconds;
      totalDuration += duration;

      const outputFile = path.join(outputDir, `clip_${i + 1}.mp4`);

      // Build FFmpeg command for frame-accurate lossless trimming
      const command = `ffmpeg -ss ${startSeconds} -i "${inputFile}" -t ${duration} -c copy -avoid_negative_ts make_zero "${outputFile}"`;

      console.log(`FFmpeg command for clip ${i + 1}:`, command);

      // Execute FFmpeg command with no timeout
      await execAsync(command, { timeout: 0 });

      // Check if output file was created
      if (!fs.existsSync(outputFile)) {
        throw new Error(`Failed to create trimmed video for clip ${i + 1}`);
      }

      const stats = fs.statSync(outputFile);
      results.push({
        filename: `clip_${i + 1}.mp4`,
        size: stats.size,
        sizeFormatted: formatFileSize(stats.size),
        duration: formatDuration(duration),
        downloadUrl: `/api/download-trim?file=${encodeURIComponent(`trimmed_${timestamp}/clip_${i + 1}.mp4`)}`
      });

      console.log(`Clip ${i + 1} trimmed successfully:`, outputFile);
    }

    console.log('All clips trimmed successfully');

    // Return JSON response with download URLs
    res.status(200).json({
      success: true,
      message: "Video trimmed successfully",
      clips: results,
      totalClips: trimRanges.length,
      totalDuration: formatDuration(totalDuration)
    });

  } catch (error) {
    console.error('=== TRIM ERROR ===');
    console.error('Error processing video trim:', error);
    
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
      error: error.message || "Failed to trim video" 
    });
  }
}
