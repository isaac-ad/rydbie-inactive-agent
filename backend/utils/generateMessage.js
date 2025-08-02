const OpenAI = require('openai');
require('dotenv').config({ path: __dirname + '/../.env' });

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generate a personalized follow-up message for an inactive student
 * @param {Object} student - Student object with name, email, etc.
 * @returns {Promise<string>} Generated message
 */
async function generateFollowUpMessage(student) {
    try {
        console.log(`🤖 Generating message for ${student.name}...`);
        
        const prompt = `Generate a friendly, encouraging follow-up message for a student named ${student.name} who started using Rydbie but became inactive. 

The message should:
- Be warm and personal (use their first name)
- Acknowledge they started the process
- Offer help and support
- Include a call-to-action to continue
- Be concise (2-3 sentences max)
- Sound natural and not pushy

Example format: "Hey [Name], we noticed you started booking with Rydbie but didn't finish. Need help? Click here to continue: https://rydbie.com/resume/[ID]"

Student info:
- Name: ${student.name}
- Email: ${student.email}
- Phone: ${student.phone}

Generate the message:`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4",
            messages: [
                {
                    role: "system",
                    content: "You are a helpful assistant that generates friendly, personalized follow-up messages for students who started using a service but became inactive. Keep messages warm, encouraging, and concise."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            max_tokens: 150,
            temperature: 0.7
        });

        const generatedMessage = completion.choices[0].message.content.trim();
        console.log(`✅ Generated message for ${student.name}: "${generatedMessage}"`);
        
        return generatedMessage;
    } catch (error) {
        console.error('❌ Error generating message:', error.message);
        
        // Fallback message if OpenAI fails
        const fallbackMessage = `Hey ${student.name}, we noticed you started booking with Rydbie but didn't finish. Need help? Click here to continue: https://rydbie.com/resume/${student._id}`;
        console.log(`📝 Using fallback message for ${student.name}`);
        
        return fallbackMessage;
    }
}

module.exports = {
    generateFollowUpMessage
}; 