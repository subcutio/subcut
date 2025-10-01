import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

// Helper function to download video from various platforms
const downloadVideo = async (url, outputDir) => {
  console.log(`Starting video download: ${url}`);
  
  const timestamp = Date.now();
  const outputPath = path.join(outputDir, `video_${timestamp}.%(ext)s`);
  
  try {
    // Use yt-dlp with Instagram-specific handling
    let command;
    
    if (url.includes('instagram.com')) {
      // Instagram-specific command with better handling for age-restricted content
      command = `yt-dlp "${url}" -f "best" -o "${outputPath}" --no-playlist --write-info-json --write-thumbnail --merge-output-format mp4 --prefer-ffmpeg --no-check-certificate --user-agent "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" --age-limit 18 --postprocessor-args "ffmpeg:-c:v libx264 -c:a aac -movflags +faststart"`;
    } else {
      // Standard command for other platforms
      command = `yt-dlp "${url}" -f "bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo[ext=mp4]+bestaudio/bestvideo+bestaudio/best[ext=mp4]/best" -o "${outputPath}" --no-playlist --write-info-json --write-thumbnail --merge-output-format mp4 --prefer-ffmpeg --no-check-certificate --postprocessor-args "ffmpeg:-c:v libx264 -c:a aac -movflags +faststart"`;
    }
    
    console.log(`Executing command: ${command}`);
    
    const result = await execAsync(command, { 
      timeout: 0, // No timeout
      maxBuffer: 1024 * 1024 * 10 // 10MB buffer
    });
    
    const { stdout, stderr } = result;
    console.log('Download stdout:', stdout);
    if (stderr) {
      console.log('Download stderr:', stderr);
      // Don't treat stderr as error, download tools often output info to stderr
    }
    
    // Find the downloaded file
    const files = fs.readdirSync(outputDir);
    console.log('Available files in uploads directory:', files);
    
    // Look for video files with our timestamp
    const videoFiles = files.filter(file => file.startsWith(`video_${timestamp}`));
    console.log('Files matching timestamp:', videoFiles);
    
    // Prioritize MP4, then other video formats
    const videoFile = videoFiles.find(file => file.endsWith('.mp4')) || 
                     videoFiles.find(file => file.endsWith('.webm')) ||
                     videoFiles.find(file => file.endsWith('.mkv')) ||
                     videoFiles.find(file => file.endsWith('.avi')) ||
                     videoFiles.find(file => file.endsWith('.mov'));
    
    const infoFile = files.find(file => file.startsWith(`video_${timestamp}`) && file.endsWith('.info.json'));
    const thumbnailFile = files.find(file => file.startsWith(`video_${timestamp}`) && (file.endsWith('.jpg') || file.endsWith('.webp')));
    
    if (!videoFile) {
      console.error('No video file found. Available files:', files);
      throw new Error(`Downloaded video file not found. Available files: ${files.join(', ')}`);
    }
    
    console.log(`Found video file: ${videoFile}`);
    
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
      title: videoInfo.title || 'Downloaded Video',
      duration: videoInfo.duration || 0,
      uploader: videoInfo.uploader || 'Unknown',
      thumbnail: thumbnailFile ? path.join(outputDir, thumbnailFile) : null,
      quality: videoInfo.width && videoInfo.height ? `${videoInfo.width}x${videoInfo.height}` : 'Unknown',
      fps: videoInfo.fps || 'Unknown',
      format: videoInfo.ext || 'mp4'
    };
    
  } catch (error) {
    console.error('Download error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      signal: error.signal,
      stdout: error.stdout,
      stderr: error.stderr
    });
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

  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    // Enhanced URL validation for multiple platforms
    const supportedPlatforms = [
      'youtube.com', 'youtu.be', 'vimeo.com', 'twitter.com', 'x.com', 
      'tiktok.com', 'instagram.com', 'facebook.com', 'twitch.tv',
      'dailymotion.com', 'rumble.com', 'bitchute.com'
    ];
    
    const isValidUrl = supportedPlatforms.some(platform => url.includes(platform));
    
    if (!isValidUrl) {
      return res.status(400).json({ 
        error: "Please provide a valid video URL from supported platforms",
        supportedPlatforms: supportedPlatforms
      });
    }

    const uploadsDir = path.join(process.cwd(), 'uploads');
    
    // Ensure uploads directory exists
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    console.log(`Processing video download request: ${url}`);
    
    // Download the video
    const downloadResult = await downloadVideo(url, uploadsDir);
    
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
    console.error("Error downloading video:", error);
    
    return res.status(500).json({ 
      error: "Failed to download video", 
      details: error.message 
    });
  }
}
