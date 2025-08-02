const { sendSms } = require('./sendSms');
const { markStudentAsContacted } = require('./markContacted');

/**
 * Handle user responses during voice calls
 * @param {string} response - User's voice response
 * @param {Object} student - Student object
 * @returns {Promise<Object>} Action taken
 */
async function handleCallResponse(response, student) {
    try {
        console.log(`🗣️  User response: "${response}" for ${student.name}`);
        
        // Convert response to lowercase for easier matching
        const userResponse = response.toLowerCase();
        
        if (userResponse.includes('yes') || userResponse.includes('yeah') || userResponse.includes('sure')) {
            console.log(`✅ ${student.name} said YES - taking action...`);
            
            // Send follow-up SMS with direct link
            const followUpMessage = `Great ${student.name}! Here's your direct link to continue your booking: https://rydbie.com/resume/${student._id}. We're here to help!`;
            
            await sendSms(student.phone, followUpMessage);
            console.log(`📱 Sent follow-up SMS to ${student.name}`);
            
            // Mark as contacted
            await markStudentAsContacted(student._id);
            console.log(`✅ Marked ${student.name} as contacted`);
            
            return {
                action: 'sent_followup_sms',
                message: 'Sent follow-up SMS with direct link'
            };
            
        } else if (userResponse.includes('no') || userResponse.includes('not now') || userResponse.includes('later')) {
            console.log(`⚠️  ${student.name} said NO - will follow up later`);
            
            // Send gentle reminder later
            const gentleMessage = `No worries ${student.name}! We'll send you a reminder in a few days. Your booking is saved and ready when you are.`;
            
            await sendSms(student.phone, gentleMessage);
            console.log(`📱 Sent gentle reminder to ${student.name}`);
            
            return {
                action: 'sent_gentle_reminder',
                message: 'Sent gentle reminder for later'
            };
            
        } else {
            console.log(`❓ ${student.name} gave unclear response: "${response}"`);
            
            // Send default follow-up
            const defaultMessage = `Thanks ${student.name}! You can always visit our website to continue your booking. We're here to help anytime.`;
            
            await sendSms(student.phone, defaultMessage);
            console.log(`📱 Sent default follow-up to ${student.name}`);
            
            return {
                action: 'sent_default_followup',
                message: 'Sent default follow-up message'
            };
        }
        
    } catch (error) {
        console.error(`❌ Error handling call response for ${student.name}:`, error.message);
        throw error;
    }
}

/**
 * Process different types of responses
 * @param {string} response - User's response
 * @param {string} questionType - Type of question asked
 * @param {Object} student - Student object
 * @returns {Promise<Object>} Action taken
 */
async function processResponse(response, questionType, student) {
    const userResponse = response.toLowerCase();
    
    switch (questionType) {
        case 'booking_help':
            if (userResponse.includes('yes')) {
                // Send direct booking link
                const bookingLink = `https://rydbie.com/resume/${student._id}`;
                await sendSms(student.phone, `Here's your direct booking link: ${bookingLink}`);
                return { action: 'sent_booking_link' };
            }
            break;
            
        case 'text_message':
            if (userResponse.includes('yes')) {
                // Send detailed SMS
                const detailedMessage = `Hi ${student.name}! Here's your personalized booking link: https://rydbie.com/resume/${student._id}. We've saved your progress and are ready to help you complete your booking.`;
                await sendSms(student.phone, detailedMessage);
                return { action: 'sent_detailed_sms' };
            }
            break;
            
        default:
            return await handleCallResponse(response, student);
    }
}

module.exports = {
    handleCallResponse,
    processResponse
}; 