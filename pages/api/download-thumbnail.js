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
    const filePath = path.join(process.cwd(), "uploads", "thumbnails", file);
    console.log(`Looking for file: ${filePath}`);
    
    if (!fs.existsSync(filePath)) {
      console.log(`File not found: ${filePath}`);
      return res.status(404).json({ error: "File not found" });
    }

    const stats = fs.statSync(filePath);
    const fileSize = stats.size;

    // Set appropriate headers based on file type
    if (file.endsWith('.zip')) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${file}"`);
    } else if (file.endsWith('.jpg') || file.endsWith('.jpeg')) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Content-Disposition', `attachment; filename="${file}"`);
    } else {
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${file}"`);
    }

    res.setHeader('Content-Length', fileSize);
    res.setHeader('Cache-Control', 'no-cache');

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    
    fileStream.on('error', (streamError) => {
      console.error('Error streaming file:', streamError);
      if (!res.headersSent) {
        res.status(500).json({ error: "Error streaming file" });
      }
    });
    
    fileStream.pipe(res);

    // Note: Files are kept for potential re-downloads
    // They will be cleaned up by the system or manual cleanup

  } catch (error) {
    console.error("Error downloading thumbnail:", error);
    return res.status(500).json({ error: "Failed to download file" });
  }
}
