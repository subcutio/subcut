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
    
    console.log('Download request for file:', file);
    console.log('Looking for file at path:', filePath);
    
    if (!fs.existsSync(filePath)) {
      console.log('File not found at path:', filePath);
      return res.status(404).json({ error: "File not found" });
    }

    const stats = fs.statSync(filePath);
    const fileSize = stats.size;

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Length', fileSize);
    res.setHeader('Content-Disposition', `attachment; filename="${file}"`);
    res.setHeader('Cache-Control', 'no-cache');

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      try {
        // Don't delete immediately - let's debug first
        console.log(`Download completed for: ${file}`);
        // fs.unlinkSync(filePath);
        // console.log(`Downloaded and cleaned up: ${file}`);
      } catch (cleanupError) {
        console.error("Error cleaning up file:", cleanupError);
      }
    });

  } catch (error) {
    console.error("Error downloading resized video:", error);
    return res.status(500).json({ error: "Failed to download video" });
  }
}
