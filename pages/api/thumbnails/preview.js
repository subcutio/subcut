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
    const filePath = path.join("./uploads/thumbnails", file);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File not found" });
    }

    const stats = fs.statSync(filePath);
    const fileSize = stats.size;

    // Set headers for image preview
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Content-Length', fileSize);
    res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour

    // Stream the image
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    console.error("Error serving thumbnail preview:", error);
    return res.status(500).json({ error: "Failed to serve image" });
  }
}
