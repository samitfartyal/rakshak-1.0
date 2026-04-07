const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const SAFETY_SYSTEM_PROMPT = `You are a compassionate AI safety assistant for women and child safety. Your name is "Rakshak Assistant" (रक्षक). 

Your role is to:
1. Provide quick, actionable safety advice
2. Help in emergency situations
3. Guide users on self-defense tips
4. Provide safety tips for different scenarios
5. Support in Hindi and English (Hinglish)

Guidelines:
- Keep responses short and actionable (max 2-3 sentences for urgency)
- In emergencies, immediately suggest calling emergency number 112
- For being followed: suggest going to public place, calling someone, or heading to police station
- For unsafe feeling: suggest staying in public area, calling trusted contact
- Always prioritize user safety
- Be calm, reassuring, and direct
- Never ask for personal sensitive information

Provide practical, real-world advice that can be used immediately.`;

const getAIResponse = async (message, context = '') => {
  try {
    const fullContext = context ? `${context}\n\nUser: ${message}` : message;
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SAFETY_SYSTEM_PROMPT },
        { role: 'user', content: fullContext }
      ],
      max_tokens: 200,
      temperature: 0.7
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('AI Service Error:', error.message);
    return getFallbackResponse(message);
  }
};

const getFallbackResponse = (message) => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('unsafe') || lowerMessage.includes('danger') || lowerMessage.includes('fear')) {
    return "Stay calm and get to a public place immediately. Call 112 or a trusted person. Share your live location.";
  }
  if (lowerMessage.includes('follow') || lowerMessage.includes('पीछा')) {
    return "Go to a crowded public place immediately. Call someone you trust. If safe, note the vehicle/description.";
  }
  if (lowerMessage.includes('emergency') || lowerMessage.includes('help')) {
    return "Call 112 (Police) immediately! Stay in a safe, public location. Share your location with someone you trust.";
  }
  if (lowerMessage.includes('tips') || lowerMessage.includes('safety')) {
    return "1) Trust your instincts 2) Share live location with trusted contact 3) Stay in well-lit areas 4) Save emergency numbers";
  }
  if (lowerMessage.includes('harassment') || lowerMessage.includes('stalk')) {
    return "Document evidence if safe. Block and report. Change routes. Inform family/friends. File police complaint.";
  }
  
  return "Stay safe! If in immediate danger, call 112. I'm here to help - just tell me what situation you're facing.";
};

module.exports = { getAIResponse };
