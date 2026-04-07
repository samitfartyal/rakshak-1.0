const { getAIResponse } = require('../services/aiService');

const sendMessage = async (req, res, next) => {
  try {
    const { message, context } = req.body;
    
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const response = await getAIResponse(message, context);

    res.json({
      success: true,
      data: {
        message: response,
        timestamp: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage };
