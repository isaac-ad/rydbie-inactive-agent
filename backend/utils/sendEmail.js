const sgMail = require('@sendgrid/mail');
require('dotenv').config({ path: __dirname + '/../.env' });

// Initialize SendGrid
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@rydbie.com';

/**
 * Send email using SendGrid
 * @param {string} toEmail - Recipient's email address
 * @param {string} subject - Email subject
 * @param {string} message - Email content
 * @param {string} studentName - Student's name for personalization
 * @returns {Promise<Object>} SendGrid result
 */
async function sendEmail(toEmail, subject, message, studentName) {
    try {
        console.log(`📧 Sending email to ${toEmail}...`);
        
        // Validate email format
        if (!toEmail || !toEmail.includes('@')) {
            throw new Error('Invalid email format');
        }

        // Create HTML email with better formatting
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Rydbie Follow-up</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; }
                    .content { padding: 20px 0; }
                    .button { display: inline-block; padding: 12px 24px; background-color: #007bff; 
                             color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                    .footer { font-size: 12px; color: #666; margin-top: 30px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h2>Rydbie</h2>
                    </div>
                    <div class="content">
                        <p>${message}</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated follow-up from Rydbie.</p>
                        <p>If you have any questions, please contact our support team.</p>
                    </div>
                </div>
            </body>
            </html>
        `;

        const msg = {
            to: toEmail,
            from: FROM_EMAIL,
            subject: subject,
            text: message, // Plain text version
            html: htmlContent // HTML version
        };

        const result = await sgMail.send(msg);
        console.log(`✅ Email sent successfully to ${toEmail}`);
        return result;
    } catch (error) {
        console.error('❌ Error sending email:', error.message);
        
        // Log specific SendGrid errors
        if (error.response) {
            console.error('SendGrid Error Details:', error.response.body);
        }
        
        throw error;
    }
}

/**
 * Check if email sending is properly configured
 * @returns {boolean} True if all required env vars are set
 */
function isEmailConfigured() {
    const requiredVars = ['SENDGRID_API_KEY'];
    
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
        console.warn(`⚠️  Email not configured. Missing: ${missingVars.join(', ')}`);
        return false;
    }
    
    return true;
}

module.exports = {
    sendEmail,
    isEmailConfigured
}; 