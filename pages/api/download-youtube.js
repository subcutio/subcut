import fs from "fs";
import path from "path";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { file } = req.query;

  if (!file) {
    return res.status(400).json({ error: "File parameter is required" });
  }

  try {
    const filePath = path.join("./uploads", file);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File not found" });
    }

    const stats = fs.statSync(filePath);
    const fileSize = stats.size;

    // Set headers for video download
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Length', fileSize);
    res.setHeader('Content-Disposition', `attachment; filename="${file}"`);
    res.setHeader('Cache-Control', 'no-cache');

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    // Clean up file after download
    fileStream.on('end', () => {
      try {
        fs.unlinkSync(filePath);
        console.log(`Downloaded and cleaned up: ${file}`);
        
        // Also clean up any associated files (info.json, thumbnail)
        const baseName = file.replace('.mp4', '');
        const uploadsDir = path.dirname(filePath);
        
        const files = fs.readdirSync(uploadsDir);
        files.forEach(f => {
          if (f.startsWith(baseName) && f !== file) {
            try {
              fs.unlinkSync(path.join(uploadsDir, f));
              console.log(`Cleaned up associated file: ${f}`);
            } catch (cleanupError) {
              console.error(`Error cleaning up ${f}:`, cleanupError);
            }
          }
        });
      } catch (cleanupError) {
        console.error("Error cleaning up file:", cleanupError);
      }
    });

  } catch (error) {
    console.error("Error downloading YouTube video:", error);
    return res.status(500).json({ error: "Failed to download video" });
  }
}
