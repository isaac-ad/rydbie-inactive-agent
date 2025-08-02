const cron = require('node-cron');
require('dotenv').config({ path: __dirname + '/.env' });

// Import our modules
const { findInactiveStudents, connectToDatabase, closeConnection } = require('./db');
const { generateFollowUpMessage } = require('./utils/generateMessage');
const { sendSms, isSmsConfigured } = require('./utils/sendSms');
const { sendEmail, isEmailConfigured } = require('./utils/sendEmail');
const { markStudentAsContacted } = require('./utils/markContacted');

/**
 * Main function to process inactive students
 */
async function processInactiveStudents() {
    console.log('\n🚀 Starting daily follow-up process...');
    console.log(`⏰ Time: ${new Date().toLocaleString()}`);
    
    try {
        // Connect to database
        await connectToDatabase();
        
        // Find all inactive students
        const inactiveStudents = await findInactiveStudents();
        
        if (inactiveStudents.length === 0) {
            console.log('✅ No inactive students found. All done!');
            return;
        }
        
        console.log(`📋 Processing ${inactiveStudents.length} inactive students...`);
        
        // Process each student
        for (const student of inactiveStudents) {
            await processStudent(student);
        }
        
        console.log('🎉 Daily follow-up process completed successfully!');
        
    } catch (error) {
        console.error('❌ Error in daily follow-up process:', error.message);
    } finally {
        // Close database connection
        await closeConnection();
    }
}

/**
 * Process a single student
 * @param {Object} student - Student object
 */
async function processStudent(student) {
    try {
        console.log(`\n👤 Processing student: ${student.name} (${student.email})`);
        
        // Generate personalized message
        const message = await generateFollowUpMessage(student);
        
        // Send communications
        const promises = [];
        
        // Send SMS if configured and phone number exists
        if (isSmsConfigured() && student.phone) {
            promises.push(
                sendSms(student.phone, message)
                    .catch(error => {
                        console.error(`❌ SMS failed for ${student.name}:`, error.message);
                    })
            );
        }
        
        // Make voice call if configured and phone number exists
        const { makeCall, isCallConfigured } = require('./utils/makeCall');
        if (isCallConfigured() && student.phone) {
            const callMessage = `Hello ${student.name}! This is your Rydbie AI assistant calling. ${message}`;
            promises.push(
                makeCall(student.phone, callMessage)
                    .catch(error => {
                        console.error(`❌ Voice call failed for ${student.name}:`, error.message);
                    })
            );
        }
        
        // Send email if configured
        if (isEmailConfigured() && student.email) {
            const subject = `Hey ${student.name}, let's get you back on track!`;
            promises.push(
                sendEmail(student.email, subject, message, student.name)
                    .catch(error => {
                        console.error(`❌ Email failed for ${student.name}:`, error.message);
                    })
            );
        }
        
        // Wait for all communications to complete
        await Promise.allSettled(promises);
        
        // Mark student as contacted
        await markStudentAsContacted(student._id);
        
        console.log(`✅ Successfully processed ${student.name}`);
        
    } catch (error) {
        console.error(`❌ Error processing student ${student.name}:`, error.message);
    }
}

/**
 * Manual trigger function for testing
 */
async function manualTrigger() {
    console.log('🔧 Manual trigger activated...');
    await processInactiveStudents();
}

// Set up cron job to run every day at 10:00 AM
const cronSchedule = '0 10 * * *'; // Every day at 10:00 AM

console.log('🤖 Rydbie AI Agent Starting...');
console.log(`📅 Cron schedule: ${cronSchedule} (every day at 10:00 AM)`);

// Check configuration
console.log('\n🔧 Configuration Check:');
console.log(`📧 Email configured: ${isEmailConfigured() ? '✅' : '❌'}`);
console.log(`📱 SMS configured: ${isSmsConfigured() ? '✅' : '❌'}`);
console.log(`🗄️  MongoDB URI: ${process.env.MONGODB_URI ? '✅ Set' : '❌ Missing'}`);
console.log(`🤖 OpenAI API Key: ${process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Missing'}`);

// Start the cron job
cron.schedule(cronSchedule, async () => {
    console.log('\n⏰ Cron job triggered!');
    await processInactiveStudents();
});

// Handle manual trigger via command line argument
if (process.argv.includes('--manual')) {
    console.log('🔧 Manual mode detected');
    manualTrigger().then(() => {
        console.log('✅ Manual process completed');
        process.exit(0);
    }).catch(error => {
        console.error('❌ Manual process failed:', error);
        process.exit(1);
    });
} else {
    console.log('\n⏰ Cron job scheduled. The agent will run automatically every day at 10:00 AM.');
    console.log('💡 To test manually, run: npm start -- --manual');
    console.log('🔄 Press Ctrl+C to stop the agent');
    
    // Keep the process running
    process.on('SIGINT', async () => {
        console.log('\n👋 Shutting down Rydbie AI Agent...');
        await closeConnection();
        process.exit(0);
    });
} 