const twilio = require('twilio');
require('dotenv').config({ path: __dirname + '/../.env' });

// Initialize Twilio client
const twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

const FROM_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

/**
 * Make an interactive voice call with specific questions
 * @param {string} toPhone - Recipient's phone number
 * @param {string} studentName - Student's name
 * @returns {Promise<Object>} Twilio call result
 */
async function makeInteractiveCall(toPhone, studentName) {
    try {
        console.log(`📞 Making interactive call to ${toPhone}...`);
        
        // Validate phone number format
        if (!toPhone || toPhone.length < 10) {
            throw new Error('Invalid phone number format');
        }

        // Ensure phone number has country code
        let formattedPhone = toPhone;
        if (!toPhone.startsWith('+')) {
            formattedPhone = `+1${toPhone}`; // Default to US (+1)
        }

        // Create interactive TwiML with specific questions
        const twiml = new twilio.twiml.VoiceResponse();
        
        // Use the most natural, human-like voice (similar to ChatGPT)
        twiml.say({
            voice: 'Polly.Joanna-Neural', // Most natural, smooth voice like ChatGPT
            language: 'en-US',
            rate: '0.9', // Slightly slower for more natural pace
            pitch: '0%' // Natural pitch
        }, `Hello ${studentName}! This is your Rydbie AI assistant calling. I noticed you started booking with us but didn't finish. I'd love to help you complete your booking.`);

        // Ask the first question
        const gather1 = twiml.gather({
            input: 'speech',
            timeout: 10,
            speechTimeout: 'auto',
            action: '/handle-response-1',
            method: 'POST'
        });

        gather1.say({
            voice: 'Polly.Joanna-Neural',
            language: 'en-US',
            rate: '0.9',
            pitch: '0%'
        }, `Did you encounter any issues while trying to complete your booking? Just say yes or no.`);

        // If no response to first question, ask second question
        twiml.say({
            voice: 'Polly.Joanna-Neural',
            language: 'en-US',
            rate: '0.9',
            pitch: '0%'
        }, `No worries if you're busy. Let me ask you something else.`);

        const gather2 = twiml.gather({
            input: 'speech',
            timeout: 10,
            speechTimeout: 'auto',
            action: '/handle-response-2',
            method: 'POST'
        });

        gather2.say({
            voice: 'Polly.Joanna-Neural',
            language: 'en-US',
            rate: '0.9',
            pitch: '0%'
        }, `Would you like me to send you a text message with a direct link to continue your booking? Just say yes or no.`);

        // Final message if no response
        twiml.say({
            voice: 'Polly.Joanna-Neural',
            language: 'en-US',
            rate: '0.9',
            pitch: '0%'
        }, `No worries if you're busy right now. You can always visit our website to continue your booking. Thank you for choosing Rydbie!`);

        // Make the call
        const result = await twilioClient.calls.create({
            twiml: twiml.toString(),
            from: FROM_PHONE_NUMBER,
            to: formattedPhone
        });

        console.log(`✅ Interactive call initiated to ${toPhone} (SID: ${result.sid})`);
        return result;
    } catch (error) {
        console.error('❌ Error making call:', error.message);
        
        // Log specific Twilio errors
        if (error.code) {
            console.error(`Twilio Error Code: ${error.code}`);
        }
        
        throw error;
    }
}

/**
 * Make a simple voice call with natural voice
 * @param {string} toPhone - Recipient's phone number
 * @param {string} message - Message to speak
 * @returns {Promise<Object>} Twilio call result
 */
async function makeCall(toPhone, message) {
    try {
        console.log(`📞 Making call to ${toPhone}...`);
        
        // Validate phone number format
        if (!toPhone || toPhone.length < 10) {
            throw new Error('Invalid phone number format');
        }

        // Ensure phone number has country code
        let formattedPhone = toPhone;
        if (!toPhone.startsWith('+')) {
            formattedPhone = `+1${toPhone}`; // Default to US (+1)
        }

        // Create TwiML with the most natural voice (like ChatGPT)
        const twiml = new twilio.twiml.VoiceResponse();
        twiml.say({
            voice: 'Polly.Joanna-Neural', // Most natural, smooth voice like ChatGPT
            language: 'en-US',
            rate: '0.9', // Slightly slower for more natural pace
            pitch: '0%' // Natural pitch
        }, message);

        // Make the call
        const result = await twilioClient.calls.create({
            twiml: twiml.toString(),
            from: FROM_PHONE_NUMBER,
            to: formattedPhone
        });

        console.log(`✅ Call initiated successfully to ${toPhone} (SID: ${result.sid})`);
        return result;
    } catch (error) {
        console.error('❌ Error making call:', error.message);
        
        // Log specific Twilio errors
        if (error.code) {
            console.error(`Twilio Error Code: ${error.code}`);
        }
        
        throw error;
    }
}

/**
 * Check if voice calling is properly configured
 * @returns {boolean} True if all required env vars are set
 */
function isCallConfigured() {
    const requiredVars = [
        'TWILIO_ACCOUNT_SID',
        'TWILIO_AUTH_TOKEN', 
        'TWILIO_PHONE_NUMBER'
    ];
    
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
        console.warn(`⚠️  Voice calling not configured. Missing: ${missingVars.join(', ')}`);
        return false;
    }
    
    return true;
}

module.exports = {
    makeCall,
    makeInteractiveCall,
    isCallConfigured
}; 