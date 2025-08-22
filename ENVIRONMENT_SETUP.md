# Environment Variables Setup Guide

## 🔧 Setting Up Email Notifications

### **Option 1: Gmail SMTP (Recommended for Real Emails)**

#### Step 1: Set up Gmail App Password
1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Click on "Security"
3. Enable "2-Step Verification" if not already enabled
4. Go to "App passwords"
5. Select "Mail" and generate a password
6. Copy the generated 16-character password

#### Step 2: Set Environment Variables

**Method A: Current Session Only**
```bash
export EMAIL_USER="your-email@gmail.com"
export EMAIL_PASS="your-16-character-app-password"
```

**Method B: One-line Command**
```bash
EMAIL_USER="your-email@gmail.com" EMAIL_PASS="your-app-password" node backend/server.js
```

**Method C: Create a .env file (Recommended)**
```bash
# Create .env file
echo "EMAIL_USER=your-email@gmail.com" > .env
echo "EMAIL_PASS=your-app-password" >> .env
echo "GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo" >> .env
```

### **Option 2: SendGrid (Alternative)**

#### Step 1: Get SendGrid API Key
1. Sign up at [SendGrid](https://sendgrid.com/)
2. Go to Settings → API Keys
3. Create a new API Key with "Mail Send" permissions
4. Copy the API key

#### Step 2: Set Environment Variables
```bash
export SENDGRID_API_KEY="your-sendgrid-api-key"
```

### **Option 3: Mailgun (Alternative)**

#### Step 1: Get Mailgun Credentials
1. Sign up at [Mailgun](https://mailgun.com/)
2. Get your domain credentials
3. Copy SMTP credentials

#### Step 2: Set Environment Variables
```bash
export MAILGUN_USER="postmaster@your-domain.mailgun.org"
export MAILGUN_PASS="your-mailgun-password"
```

## 🚀 Starting the Server

### **With Environment Variables Set**

**Method 1: Export then start**
```bash
export EMAIL_USER="your-email@gmail.com"
export EMAIL_PASS="your-app-password"
export GOOGLE_AI_API_KEY="AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo"
node backend/server.js
```

**Method 2: Inline environment variables**
```bash
EMAIL_USER="your-email@gmail.com" EMAIL_PASS="your-app-password" GOOGLE_AI_API_KEY="AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo" node backend/server.js
```

**Method 3: Using .env file (requires dotenv package)**
```bash
# Install dotenv if not already installed
npm install dotenv

# Create .env file with your variables
echo "EMAIL_USER=your-email@gmail.com" > .env
echo "EMAIL_PASS=your-app-password" >> .env
echo "GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo" >> .env

# Start server
node backend/server.js
```

## 🔍 Verifying Environment Variables

### **Check Current Variables**
```bash
# Check all environment variables
env | grep -E "(EMAIL|GOOGLE|SENDGRID|MAILGUN)"

# Check specific variables
echo "EMAIL_USER: $EMAIL_USER"
echo "EMAIL_PASS: $EMAIL_PASS"
echo "GOOGLE_AI_API_KEY: $GOOGLE_AI_API_KEY"
```

### **Test Email Configuration**
```bash
# Run the email test script
node email-test.js
```

## ⚠️ Important Notes

1. **Security**: Never commit .env files to version control
2. **Gmail**: Use App Password, not your regular password
3. **Testing**: Ethereal emails are for testing only
4. **Production**: Use real email services for production

## 🐛 Troubleshooting

### **Common Issues**

**Issue**: "Email not sent"
- **Solution**: Check if environment variables are set correctly
- **Solution**: Verify Gmail App Password is correct
- **Solution**: Check if 2FA is enabled on Gmail

**Issue**: "Permission denied"
- **Solution**: Make sure you have the correct API keys
- **Solution**: Check if the email service account is active

**Issue**: "Port already in use"
- **Solution**: Kill existing process: `pkill -f "node backend/server.js"`
- **Solution**: Use different port: `PORT=4002 node backend/server.js`

## 📧 Email Services Comparison

| Service | Free Tier | Setup Difficulty | Best For |
|---------|-----------|------------------|----------|
| Gmail SMTP | ✅ | Easy | Personal/Development |
| SendGrid | ✅ | Medium | Production |
| Mailgun | ✅ | Medium | Production |
| Ethereal | ✅ | Easy | Testing Only |

## 🎯 Quick Start Commands

```bash
# 1. Set up Gmail App Password (manual step)

# 2. Set environment variables
export EMAIL_USER="your-email@gmail.com"
export EMAIL_PASS="your-app-password"
export GOOGLE_AI_API_KEY="AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo"

# 3. Start server
node backend/server.js

# 4. Test email functionality
# - Submit feedback as tester
# - Assign to developer
# - Check email notifications
```
