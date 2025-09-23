import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";
import archiver from "archiver";

const execAsync = promisify(exec);

export const config = {
  api: {
    bodyParser: false,
  },
};

// Helper function to get video duration
const getVideoDuration = async (videoPath) => {
  try {
    const { stdout } = await execAsync(`ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${videoPath}"`);
    return parseFloat(stdout.trim());
  } catch (error) {
    console.error('Error getting video duration:', error);
    return 0;
  }
};

// Helper function to extract frame at specific timestamp
const extractFrame = async (videoPath, timestamp, outputPath) => {
  try {
    const command = `ffmpeg -i "${videoPath}" -ss ${timestamp} -vframes 1 -q:v 2 "${outputPath}"`;
    await execAsync(command, { timeout: 0 }); // No timeout
    return true;
  } catch (error) {
    console.error(`Error extracting frame at ${timestamp}:`, error);
    return false;
  }
};

// Helper function to generate thumbnails in original video size
const generateThumbnails = async (sourceImage, outputDir, baseName) => {
  const outputPath = path.join(outputDir, `${baseName}.jpg`);
  
  try {
    // Simply copy the extracted frame without any resizing
    const command = `ffmpeg -i "${sourceImage}" -q:v 2 "${outputPath}"`;
    console.log(`Generating thumbnail with command: ${command}`);
    await execAsync(command, { timeout: 0 }); // No timeout
    
    if (fs.existsSync(outputPath)) {
      const stats = fs.statSync(outputPath);
      
      return {
        name: 'Original',
        path: outputPath,
        filename: `${baseName}.jpg`,
        size: stats.size,
        sizeFormatted: formatFileSize(stats.size),
        dimensions: 'Original Size',
        downloadUrl: `/api/download-thumbnail?file=${encodeURIComponent(`${baseName}.jpg`)}`
      };
    }
  } catch (error) {
    console.error(`Error generating thumbnail:`, error);
  }
  
  return null;
};

// Helper function to format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Helper function to create ZIP file
const createZipFile = async (thumbnails, outputDir) => {
  return new Promise((resolve, reject) => {
    const zipPath = path.join(outputDir, `thumbnails_${Date.now()}.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      resolve({
        path: zipPath,
        size: archive.pointer(),
        sizeFormatted: formatFileSize(archive.pointer())
      });
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);

    thumbnails.forEach(thumbnail => {
      if (fs.existsSync(thumbnail.path)) {
        archive.file(thumbnail.path, { name: thumbnail.filename });
      }
    });

    archive.finalize();
  });
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const uploadsDir = path.join(process.cwd(), 'uploads');
  const thumbnailsDir = path.join(uploadsDir, 'thumbnails');
  
  // Ensure directories exist
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  if (!fs.existsSync(thumbnailsDir)) {
    fs.mkdirSync(thumbnailsDir, { recursive: true });
  }

  let inputFile = null;
  let originalName = '';

  try {
    // Parse form data
    const form = new IncomingForm({
      uploadDir: uploadsDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024 * 1024, // 10GB
    });

    const [fields, files] = await form.parse(req);
    
    if (!files.file || files.file.length === 0) {
      return res.status(400).json({ error: "No video file provided" });
    }

    inputFile = files.file[0];
    originalName = inputFile.originalFilename || 'video';

    console.log(`Processing thumbnail generation for: ${originalName}`);

    // Get video duration
    const duration = await getVideoDuration(inputFile.filepath);
    console.log(`Video duration: ${duration} seconds`);

    // Get custom timestamp from form data
    const customTimestamp = fields.timestamp ? parseFloat(fields.timestamp) : null;
    
    if (!customTimestamp || customTimestamp < 0 || customTimestamp > duration) {
      return res.status(400).json({ error: "Please provide a valid timestamp" });
    }
    
    const timestamps = [customTimestamp];

    const allThumbnails = [];
    const timestamp = Date.now();

    // Extract frames at each timestamp
    for (let i = 0; i < timestamps.length; i++) {
      const time = timestamps[i];
      const baseName = `thumb_${timestamp}_${i + 1}`;
      const sourceImagePath = path.join(thumbnailsDir, `${baseName}_source.jpg`);
      
      console.log(`Extracting frame at ${time}s...`);
      
      // Extract frame
      const success = await extractFrame(inputFile.filepath, time, sourceImagePath);
      
      if (success && fs.existsSync(sourceImagePath)) {
        // Generate thumbnail in original video size
        console.log(`Generating thumbnail for frame at ${time}s...`);
        const thumbnail = await generateThumbnails(sourceImagePath, thumbnailsDir, baseName);
        
        if (thumbnail) {
          console.log(`Successfully generated thumbnail: ${thumbnail.filename}`);
          allThumbnails.push({
            timestamp: time,
            timestampFormatted: formatTime(time),
            thumbnail: thumbnail
          });
        } else {
          console.error(`Failed to generate thumbnail for frame at ${time}s`);
        }

        // Clean up source image
        try {
          fs.unlinkSync(sourceImagePath);
        } catch (error) {
          console.error('Error cleaning up source image:', error);
        }
      }
    }

    if (allThumbnails.length === 0) {
      return res.status(500).json({ error: "Failed to generate thumbnail" });
    }

    console.log(`Generated 1 thumbnail`);

    // Return results
    const response = {
      success: true,
      message: "Thumbnail generated successfully",
      video: {
        filename: originalName,
        duration: formatTime(duration),
        durationSeconds: duration
      },
      thumbnail: allThumbnails[0].thumbnail // Single thumbnail data directly
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error("Error generating thumbnails:", error);
    
    return res.status(500).json({ 
      error: "Failed to generate thumbnails", 
      details: error.message 
    });
  } finally {
    // Clean up input file
    if (inputFile && fs.existsSync(inputFile.filepath)) {
      try {
        fs.unlinkSync(inputFile.filepath);
      } catch (error) {
        console.error("Error cleaning up input file:", error);
      }
    }
  }
}

// Helper function to format time
const formatTime = (seconds) => {
  if (!seconds || seconds < 0) return '0:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }
};
