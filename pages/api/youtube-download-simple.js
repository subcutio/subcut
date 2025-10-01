export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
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

    // For now, return a message explaining the limitation
    return res.status(200).json({
      success: false,
      message: "🚧 Video downloading is temporarily unavailable on this hosting platform. We're working on a solution!",
      error: "Hosting platform doesn't support video downloading tools",
      suggestion: "Please try again later or contact support",
      note: "This is a known limitation with serverless hosting. We're exploring alternative solutions."
    });
  } catch (error) {
    console.error('Error in youtube-download-simple:', error);
    return res.status(500).json({ 
      error: "Internal server error", 
      details: error.message 
    });
  }
}
