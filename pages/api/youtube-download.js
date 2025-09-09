import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export const config = {
  api: {
    bodyParser: true,
  },
};

// Helper function to download YouTube video
const downloadYouTubeVideo = async (url, outputDir) => {
  console.log(`Starting YouTube download: ${url}`);
  
  const timestamp = Date.now();
  const outputPath = path.join(outputDir, `youtube_${timestamp}.%(ext)s`);
  
  try {
    // Use yt-dlp command to get highest quality available
    const command = `yt-dlp "${url}" -f "bestvideo[height<=2160][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=2160]+bestaudio/bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best[ext=mp4]/best" -o "${outputPath}" --no-playlist --write-info-json --write-thumbnail --merge-output-format mp4 --prefer-ffmpeg`;
    
    console.log(`Executing command: ${command}`);
    const { stdout, stderr } = await execAsync(command);
    
    if (stderr) {
      console.log('yt-dlp stderr:', stderr);
    }
    if (stdout) {
      console.log('yt-dlp stdout:', stdout);
    }
    
    // Find the downloaded file
    const files = fs.readdirSync(outputDir);
    const videoFile = files.find(file => file.startsWith(`youtube_${timestamp}`) && file.endsWith('.mp4'));
    const infoFile = files.find(file => file.startsWith(`youtube_${timestamp}`) && file.endsWith('.info.json'));
    const thumbnailFile = files.find(file => file.startsWith(`youtube_${timestamp}`) && (file.endsWith('.jpg') || file.endsWith('.webp')));
    
    if (!videoFile) {
      throw new Error('Downloaded video file not found');
    }
    
    const fullPath = path.join(outputDir, videoFile);
    const stats = fs.statSync(fullPath);
    
    let videoInfo = {};
    if (infoFile) {
      try {
        const infoPath = path.join(outputDir, infoFile);
        videoInfo = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
        console.log(`Video quality info: ${videoInfo.width}x${videoInfo.height} @ ${videoInfo.fps}fps, format: ${videoInfo.ext}`);
      } catch (error) {
        console.error('Error reading video info:', error);
      }
    }
    
    console.log(`Download completed: ${videoFile} (${formatFileSize(stats.size)})`);
    
    return {
      filename: videoFile,
      path: fullPath,
      size: stats.size,
      sizeFormatted: formatFileSize(stats.size),
      title: videoInfo.title || 'Unknown Title',
      duration: videoInfo.duration || 0,
      uploader: videoInfo.uploader || 'Unknown',
      thumbnail: thumbnailFile ? path.join(outputDir, thumbnailFile) : null,
      quality: videoInfo.width && videoInfo.height ? `${videoInfo.width}x${videoInfo.height}` : 'Unknown',
      fps: videoInfo.fps || 'Unknown',
      format: videoInfo.ext || 'mp4'
    };
    
  } catch (error) {
    console.error('Download error:', error);
    throw new Error(`Download failed: ${error.message}`);
  }
};

// Helper function to format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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

  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "YouTube URL is required" });
  }

  // Basic URL validation
  if (!url.includes('youtube.com') && !url.includes('youtu.be')) {
    return res.status(400).json({ error: "Please provide a valid YouTube URL" });
  }

  const uploadsDir = path.join(process.cwd(), 'uploads');
  
  // Ensure uploads directory exists
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  try {
    console.log(`Processing YouTube download request: ${url}`);
    
    // Download the video
    const downloadResult = await downloadYouTubeVideo(url, uploadsDir);
    
    console.log(`Download completed: ${downloadResult.filename} (${downloadResult.sizeFormatted})`);
    
    // Return download information
    const response = {
      success: true,
      message: "Video downloaded successfully",
      video: {
        filename: downloadResult.filename,
        title: downloadResult.title,
        uploader: downloadResult.uploader,
        duration: formatDuration(downloadResult.duration),
        size: downloadResult.sizeFormatted,
        quality: downloadResult.quality,
        fps: downloadResult.fps,
        format: downloadResult.format,
        downloadUrl: `/api/download-youtube?file=${encodeURIComponent(downloadResult.filename)}`
      }
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error("Error downloading YouTube video:", error);
    
    return res.status(500).json({ 
      error: "Failed to download video", 
      details: error.message 
    });
  }
}
