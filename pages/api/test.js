export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

export default function handler(req, res) {
  try {
    res.status(200).json({ 
      message: "API is working!", 
      timestamp: new Date().toISOString(),
      method: req.method,
      body: req.body || null,
      headers: {
        'content-type': req.headers['content-type'],
        'user-agent': req.headers['user-agent']
      }
    });
  } catch (error) {
    console.error('Test API error:', error);
    res.status(500).json({ 
      error: "Internal server error", 
      details: error.message 
    });
  }
}
