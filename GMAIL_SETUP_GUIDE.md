# Gmail App Password Setup Guide

## 🔧 Fix "Invalid login" Error

The error `535-5.7.8 Username and Password not accepted` means you need to set up Gmail App Passwords correctly.

## 📋 Step-by-Step Instructions

### **Step 1: Enable 2-Factor Authentication**

1. **Go to Google Account Settings**
   - Visit: https://myaccount.google.com/
   - Click on "Security" in the left sidebar

2. **Enable 2-Step Verification**
   - Find "2-Step Verification" 
   - Click "Get started"
   - Follow the setup process (phone verification, etc.)
   - **This is required before you can create App Passwords**

### **Step 2: Generate App Password**

1. **Go to App Passwords**
   - After 2FA is enabled, go back to Security
   - Scroll down to find "App passwords"
   - Click on "App passwords"

2. **Create App Password**
   - Select "Mail" from the dropdown
   - Click "Generate"
   - **Copy the 16-character password** (format: `abcd efgh ijkl mnop`)

### **Step 3: Update Environment Variables**

**Option A: Update .env file**
```bash
# Replace with your real Gmail and App Password
echo "EMAIL_USER=your-real-gmail@gmail.com" > .env
echo "EMAIL_PASS=your-16-character-app-password" >> .env
echo "GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo" >> .env
```

**Option B: Use export commands**
```bash
export EMAIL_USER="your-real-gmail@gmail.com"
export EMAIL_PASS="your-16-character-app-password"
export GOOGLE_AI_API_KEY="AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo"
```

**Option C: Use the setup script**
```bash
./setup-env.sh
# Choose option 1 (Gmail SMTP)
# Enter your real Gmail address
# Enter your 16-character App Password
```

## ⚠️ Common Mistakes

### **❌ Don't Use:**
- Your regular Gmail password
- Test email addresses like `test@example.com`
- Passwords without spaces (App Passwords have spaces)
- Passwords shorter/longer than 16 characters

### **✅ Do Use:**
- Your real Gmail address
- The exact 16-character App Password from Google
- Include spaces in the App Password
- Make sure 2FA is enabled first

## 🔍 Verify Your Setup

### **Check Current Settings**
```bash
# View current .env file
cat .env

# Check environment variables
echo "EMAIL_USER: $EMAIL_USER"
echo "EMAIL_PASS: $EMAIL_PASS"
```

### **Test Email Configuration**
```bash
# Start server and check logs
node backend/server.js

# Look for this message:
# "Gmail SMTP configured for real email notifications"
```

## 🚀 Quick Fix Commands

If you have your App Password ready:

```bash
# 1. Stop any running server
pkill -f "node backend/server.js"

# 2. Update .env file with real credentials
echo "EMAIL_USER=your-real-gmail@gmail.com" > .env
echo "EMAIL_PASS=your-16-character-app-password" >> .env
echo "GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo" >> .env

# 3. Start server
node backend/server.js

# 4. Test by submitting feedback
# Check console for: "📧 Real email sent to..."
```

## 🆘 Still Having Issues?

### **Alternative: Use Ethereal (Testing Only)**
If you want to test without setting up Gmail:

```bash
# Remove email settings to use Ethereal
echo "GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo" > .env

# Start server
node backend/server.js

# Check console for: "📧 Test email captured for..."
```

### **Alternative: Use SendGrid**
```bash
# Sign up at sendgrid.com
# Get API key
echo "SENDGRID_API_KEY=your-sendgrid-api-key" > .env
echo "GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo" >> .env
```

## 📧 Expected Success Messages

When working correctly, you should see:
```
Gmail SMTP configured for real email notifications
Feedback backend running on http://localhost:4001
📧 Real email sent to user@example.com
```

Instead of:
```
❌ Failed to send email: Invalid login: 535-5.7.8 Username and Password not accepted
```
