import { NextApiRequest, NextApiResponse } from 'next';
import { IncomingForm } from 'formidable';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { uploadProcessedVideo, deleteFile } from '../../lib/storage';
import { auth } from '../../lib/firebase';
import { verifyIdToken } from 'firebase-admin/auth';

const execAsync = promisify(exec);

export const config = {
  api: {
    bodyParser: false,
  },
};

// Initialize Firebase Admin (you'll need to set up Firebase Admin SDK)
// import { initializeApp, getApps, cert } from 'firebase-admin/app';
// import { getAuth } from 'firebase-admin/auth';

// if (!getApps().length) {
//   initializeApp({
//     credential: cert({
//       projectId: process.env.FIREBASE_PROJECT_ID,
//       clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
//       privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
//     }),
//   });
// }

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Verify Firebase token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const token = authHeader.split('Bearer ')[1];
  let decodedToken;
  
  try {
    // decodedToken = await verifyIdToken(token);
    // For now, we'll skip token verification in development
    console.log('Token verification skipped in development');
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ error: "Invalid token" });
  }

  const form = new IncomingForm({
    uploadDir: "./temp-uploads",
    keepExtensions: true,
    maxFileSize: 10 * 1024 * 1024 * 1024, // 10GB
  });

  let inputFile;
  let originalName;
  let userId = 'demo-user'; // decodedToken?.uid || 'demo-user';
  
  try {
    // Create temp directory if it doesn't exist
    if (!fs.existsSync('./temp-uploads')) {
      fs.mkdirSync('./temp-uploads', { recursive: true });
    }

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

    const outputFile = path.join("./temp-uploads", `resized_${Date.now()}.mp4`);

    // Build FFmpeg command based on crop method
    let command;
    const { width, height } = targetDimensions;

    switch (cropMethod) {
      case 'center':
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      case 'left':
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:0:0" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      case 'right':
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:iw-ih*${width/height}:0" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      case 'smart':
        command = `ffmpeg -i "${inputFile}" -vf "crop=ih*${width/height}:ih:iw/2-ih*${width/height}/2:0" -c:v libx264 -crf 18 -preset medium -profile:v high -level 4.1 -c:a copy -movflags +faststart -avoid_negative_ts make_zero -start_at_zero "${outputFile}"`;
        break;
      default:
        return res.status(400).json({ error: "Invalid crop method" });
    }

    console.log('FFmpeg command:', command);

    // Execute FFmpeg command
    await execAsync(command, { timeout: 0 }); // No timeout

    // Check if output file was created
    if (!fs.existsSync(outputFile)) {
      throw new Error("Failed to create resized video");
    }

    // Upload processed video to Firebase Storage
    const processedFile = fs.readFileSync(outputFile);
    const blob = new Blob([processedFile], { type: 'video/mp4' });
    
    const uploadResult = await uploadProcessedVideo(
      blob, 
      userId, 
      originalName, 
      'resized'
    );

    // Clean up local files
    try {
      fs.unlinkSync(inputFile);
      fs.unlinkSync(outputFile);
      console.log('Local files cleaned up successfully');
    } catch (cleanupError) {
      console.error('Error cleaning up local files:', cleanupError);
    }

    // Return the Firebase Storage URL
    res.status(200).json({
      success: true,
      downloadUrl: uploadResult.url,
      fileName: `resized_${originalName}`,
      fileSize: uploadResult.size
    });

  } catch (error) {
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
