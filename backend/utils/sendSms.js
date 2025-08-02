const twilio = require('twilio');
require('dotenv').config({ path: __dirname + '/../.env' });

// Initialize Twilio client
const twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

const FROM_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

/**
 * Send SMS message using Twilio
 * @param {string} toPhone - Recipient's phone number
 * @param {string} message - Message content
 * @returns {Promise<Object>} Twilio message result
 */
async function sendSms(toPhone, message) {
    try {
        console.log(`📱 Sending SMS to ${toPhone}...`);
        
        // Validate phone number format
        if (!toPhone || toPhone.length < 10) {
            throw new Error('Invalid phone number format');
        }

        // Ensure phone number has country code
        let formattedPhone = toPhone;
        if (!toPhone.startsWith('+')) {
            formattedPhone = `+1${toPhone}`; // Default to US (+1)
        }

        const result = await twilioClient.messages.create({
            body: message,
            from: FROM_PHONE_NUMBER,
            to: formattedPhone
        });

        console.log(`✅ SMS sent successfully to ${toPhone} (SID: ${result.sid})`);
        return result;
    } catch (error) {
        console.error('❌ Error sending SMS:', error.message);
        
        // Log specific Twilio errors
        if (error.code) {
            console.error(`Twilio Error Code: ${error.code}`);
        }
        
        throw error;
    }
}

/**
 * Check if SMS sending is properly configured
 * @returns {boolean} True if all required env vars are set
 */
function isSmsConfigured() {
    const requiredVars = [
        'TWILIO_ACCOUNT_SID',
        'TWILIO_AUTH_TOKEN', 
        'TWILIO_PHONE_NUMBER'
    ];
    
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
        console.warn(`⚠️  SMS not configured. Missing: ${missingVars.join(', ')}`);
        return false;
    }
    
    return true;
}

module.exports = {
    sendSms,
    isSmsConfigured
}; 