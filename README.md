# Rydbie AI Agent - Inactive Student Follow-up

An intelligent AI agent that automatically follows up with inactive Rydbie students using personalized messages sent via SMS and email.

## 🚀 Features

- **Automated Daily Follow-ups**: Runs every day at 10:00 AM
- **AI-Powered Messages**: Uses OpenAI GPT-4 to generate personalized messages
- **Multi-Channel Communication**: Sends both SMS (Twilio) and Email (SendGrid)
- **Smart Database Integration**: Connects to MongoDB to track student status
- **Error Handling**: Robust error handling with fallback messages
- **Easy Configuration**: Simple environment variable setup

## 📁 Project Structure

```
rydbie-inactive-agent/
├── backend/
│   ├── cron.js              # Main cron job orchestrator
│   ├── db.js                # MongoDB connection and queries
│   └── utils/
│       ├── generateMessage.js # OpenAI GPT-4 message generation
│       ├── sendSms.js        # Twilio SMS sending
│       ├── sendEmail.js      # SendGrid email sending
│       └── markContacted.js  # Database update utilities
├── package.json
├── env.example              # Environment variables template
└── README.md
```

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and fill in your API keys:

```bash
cp env.example backend/.env
```

Edit `backend/.env` with your actual API keys:

```env
# MongoDB Configuration
MONGODB_URI=your_mongodb_atlas_connection_string
DATABASE_NAME=rydbie

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# Twilio Configuration (for SMS)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# SendGrid Configuration (for Email)
SENDGRID_API_KEY=your_sendgrid_api_key
FROM_EMAIL=noreply@rydbie.com
```

### 3. Set Up MongoDB Database

Create a MongoDB database with a `students` collection. Each student document should have:

```javascript
{
  _id: ObjectId,
  name: "John Doe",
  email: "john@example.com",
  phone: "+1234567890",
  status: "inactive",  // or "active"
  contacted: false     // or true
}
```

### 4. Get API Keys

- **OpenAI**: Get your API key from [OpenAI Platform](https://platform.openai.com/)
- **Twilio**: Sign up at [Twilio](https://www.twilio.com/) for SMS capabilities
- **SendGrid**: Sign up at [SendGrid](https://sendgrid.com/) for email capabilities

## 🚀 Usage

### Start the Agent

```bash
npm start
```

The agent will:
- Run automatically every day at 10:00 AM
- Find all inactive students (`status: "inactive"` and `contacted: false`)
- Generate personalized messages using GPT-4
- Send SMS and/or email to each student
- Mark students as contacted in the database

### Test Manually

To test the agent immediately:

```bash
npm start -- --manual
```

### Development Mode

For development with auto-restart:

```bash
npm run dev
```

## 📊 How It Works

1. **Daily Trigger**: Cron job runs every day at 10:00 AM
2. **Database Query**: Finds all inactive, uncontacted students
3. **AI Message Generation**: Uses GPT-4 to create personalized messages
4. **Multi-Channel Sending**: Sends SMS (Twilio) and Email (SendGrid)
5. **Status Update**: Marks students as contacted in database

## 🔧 Configuration Options

### Customize Cron Schedule

Edit `backend/cron.js` to change the schedule:

```javascript
// Current: Every day at 10:00 AM
const cronSchedule = '0 10 * * *';

// Examples:
// Every hour: '0 * * * *'
// Every Monday at 9 AM: '0 9 * * 1'
// Every 30 minutes: '*/30 * * * *'
```

### Message Customization

Edit `backend/utils/generateMessage.js` to customize the AI prompt and message generation.

### Email Template

Edit `backend/utils/sendEmail.js` to customize the HTML email template.

## 📝 Logs

The agent provides detailed logging:

- ✅ Success messages
- ❌ Error messages  
- 📊 Processing statistics
- 🔧 Configuration checks

## 🛡️ Error Handling

- **API Failures**: Graceful fallback to default messages
- **Database Issues**: Connection retry logic
- **Missing Configuration**: Clear warnings for missing API keys
- **Invalid Data**: Validation for phone numbers and emails

## 🔒 Security

- All API keys stored in environment variables
- No hardcoded secrets
- Input validation for all external data
- Secure database connections

## 📈 Monitoring

The agent logs all activities:
- Number of students processed
- Success/failure rates
- API response times
- Database connection status

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

ISC License

## 🆘 Support

If you encounter issues:

1. Check the logs for error messages
2. Verify all API keys are correctly set
3. Ensure MongoDB is running and accessible
4. Test with manual mode first

---

**Happy automating! 🚀** 