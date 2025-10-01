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
    return res.status(200).json({
      success: false,
      message: "Video resizing is temporarily unavailable on this hosting platform. We're working on a solution!",
      error: "Hosting platform doesn't support video processing tools",
      suggestion: "Please try again later or contact support"
    });
  } catch (error) {
    console.error('Error in resize-simple:', error);
    return res.status(500).json({ 
      error: "Internal server error", 
      details: error.message 
    });
  }
}
