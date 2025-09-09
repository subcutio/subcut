import fs from "fs";
import path from "path";
import { IncomingForm } from "formidable";
import { exec } from "child_process";
import { promisify } from "util";
import archiver from "archiver";

const execAsync = promisify(exec);

// Helper function to convert time string to seconds
function parseTimeToSeconds(timeStr) {
  const parts = timeStr.split(':').map(Number);
  if (parts.length === 2) {
    // MM:SS format
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 3) {
    // HH:MM:SS format
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  throw new Error('Invalid time format');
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
      allowEmptyFiles: false, // Don't allow empty files
    });
    
    const [fields, files] = await form.parse(req);
    
    const inputFile = files.file[0].filepath;
    const originalName = files.file[0].originalFilename;
    
    // Check if we have multiple cuts or single cut
    const cutsData = Array.isArray(fields.cuts) ? fields.cuts[0] : fields.cuts;
    
    let cuts;
    if (cutsData) {
      // Multiple cuts
      try {
        cuts = JSON.parse(cutsData);
      } catch (parseError) {
        fs.unlinkSync(inputFile);
        return res.status(400).json({ error: "Invalid cuts data format" });
      }
    } else {
      // Single cut (backward compatibility)
      const startTime = Array.isArray(fields.startTime) ? fields.startTime[0] : fields.startTime;
      const endTime = Array.isArray(fields.endTime) ? fields.endTime[0] : fields.endTime;
      
      if (!startTime || !endTime) {
        fs.unlinkSync(inputFile);
        return res.status(400).json({ error: "Start time and end time are required" });
      }
      
      cuts = [{ startTime, endTime }];
    }

    console.log('Processing cuts:', cuts);

    // Validate time format for all cuts
    const timeRegex = /^(\d{1,2}:)?\d{1,2}:\d{1,2}$/;
    for (const cut of cuts) {
      if (!timeRegex.test(cut.startTime) || !timeRegex.test(cut.endTime)) {
        fs.unlinkSync(inputFile);
        return res.status(400).json({ error: "Invalid time format. Use HH:MM:SS or MM:SS" });
      }
    }

    const outputFiles = [];
    const tempFiles = [];

    try {
      // Process each cut
      for (let i = 0; i < cuts.length; i++) {
        const cut = cuts[i];
        const outputFile = path.join("./uploads", `clip_${Date.now()}_${i}.mp4`);
        outputFiles.push(outputFile);
        tempFiles.push(outputFile);

        // Calculate duration from start to end time
        const startSeconds = parseTimeToSeconds(cut.startTime);
        const endSeconds = parseTimeToSeconds(cut.endTime);
        const duration = endSeconds - startSeconds;
        
        // Use frame-accurate seeking with input seeking to avoid black frames
        const command = `ffmpeg -ss ${cut.startTime} -i "${inputFile}" -t ${duration} -c:v libx264 -c:a aac -preset ultrafast -crf 18 -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        
        console.log(`Processing cut ${i + 1}: ${command}`);
        await execAsync(command);

        // Check if output file was created successfully
        if (!fs.existsSync(outputFile)) {
          throw new Error(`Failed to create output video for cut ${i + 1}`);
        }
      }

      console.log(`Successfully processed ${cuts.length} cuts from: ${originalName}`);

      if (cuts.length === 1) {
        // Single cut - return video file directly
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader('Content-Disposition', `attachment; filename="clip_${Date.now()}.mp4"`);
        
        const fileStream = fs.createReadStream(outputFiles[0]);
        fileStream.pipe(res);

        // Cleanup files after download
        fileStream.on('end', () => {
          try {
            fs.unlinkSync(inputFile);
            tempFiles.forEach(file => fs.unlinkSync(file));
            console.log('Files cleaned up successfully');
          } catch (cleanupError) {
            console.error('Error during cleanup:', cleanupError);
          }
        });

        fileStream.on('error', (error) => {
          console.error('Error streaming file:', error);
          try {
            fs.unlinkSync(inputFile);
            tempFiles.forEach(file => fs.unlinkSync(file));
          } catch (cleanupError) {
            console.error('Error during cleanup:', cleanupError);
          }
        });
      } else {
        // Multiple cuts - create zip file
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="video_clips_${Date.now()}.zip"`);

        const archive = archiver('zip', { zlib: { level: 9 } });
        archive.pipe(res);

        // Add each video file to the zip
        for (let i = 0; i < outputFiles.length; i++) {
          const cut = cuts[i];
          const fileName = `clip_${i + 1}_${cut.startTime.replace(/:/g, '-')}_to_${cut.endTime.replace(/:/g, '-')}.mp4`;
          archive.file(outputFiles[i], { name: fileName });
        }

        await archive.finalize();

        // Cleanup files after zip creation
        archive.on('end', () => {
          try {
            fs.unlinkSync(inputFile);
            tempFiles.forEach(file => fs.unlinkSync(file));
            console.log('Files cleaned up successfully');
          } catch (cleanupError) {
            console.error('Error during cleanup:', cleanupError);
          }
        });

        archive.on('error', (error) => {
          console.error('Error creating zip:', error);
          try {
            fs.unlinkSync(inputFile);
            tempFiles.forEach(file => fs.unlinkSync(file));
          } catch (cleanupError) {
            console.error('Error during cleanup:', cleanupError);
          }
        });
      }

    } catch (processingError) {
      console.error('Error processing cuts:', processingError);
      // Cleanup on error
      try {
        fs.unlinkSync(inputFile);
        tempFiles.forEach(file => {
          if (fs.existsSync(file)) {
            fs.unlinkSync(file);
          }
        });
      } catch (cleanupError) {
        console.error('Error during cleanup:', cleanupError);
      }
      throw processingError;
    }

  } catch (error) {
    console.error('Error processing video:', error);
    res.status(500).json({ error: error.message || "Failed to process video" });
  }
}
