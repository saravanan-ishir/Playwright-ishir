#!/bin/bash

# Environment Variables Setup Script
# This script helps you set up email notifications

echo "🔧 Email Notification Setup"
echo "=========================="
echo ""

# Check if .env file exists
if [ -f ".env" ]; then
    echo "📁 Found existing .env file"
    echo "Current settings:"
    grep -E "(EMAIL|GOOGLE)" .env 2>/dev/null || echo "No email settings found"
    echo ""
    read -p "Do you want to overwrite? (y/n): " overwrite
    if [ "$overwrite" != "y" ]; then
        echo "Setup cancelled."
        exit 0
    fi
fi

echo "📧 Choose your email service:"
echo "1. Gmail SMTP (Recommended)"
echo "2. SendGrid"
echo "3. Mailgun"
echo "4. Ethereal (Testing only)"
echo ""

read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo ""
        echo "📧 Gmail SMTP Setup"
        echo "=================="
        echo "1. Go to https://myaccount.google.com/"
        echo "2. Enable 2-Step Verification"
        echo "3. Generate App Password for 'Mail'"
        echo "4. Copy the 16-character password"
        echo ""
        
        read -p "Enter your Gmail address: " email_user
        read -s -p "Enter your Gmail App Password: " email_pass
        echo ""
        
        # Create .env file
        cat > .env << EOF
EMAIL_USER=$email_user
EMAIL_PASS=$email_pass
GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo
EOF
        
        echo "✅ Gmail SMTP configured!"
        ;;
        
    2)
        echo ""
        echo "📧 SendGrid Setup"
        echo "================"
        echo "1. Sign up at https://sendgrid.com/"
        echo "2. Go to Settings → API Keys"
        echo "3. Create API Key with 'Mail Send' permissions"
        echo ""
        
        read -p "Enter your SendGrid API Key: " sendgrid_key
        
        # Create .env file
        cat > .env << EOF
SENDGRID_API_KEY=$sendgrid_key
GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo
EOF
        
        echo "✅ SendGrid configured!"
        ;;
        
    3)
        echo ""
        echo "📧 Mailgun Setup"
        echo "==============="
        echo "1. Sign up at https://mailgun.com/"
        echo "2. Get your domain credentials"
        echo ""
        
        read -p "Enter your Mailgun username: " mailgun_user
        read -s -p "Enter your Mailgun password: " mailgun_pass
        echo ""
        
        # Create .env file
        cat > .env << EOF
MAILGUN_USER=$mailgun_user
MAILGUN_PASS=$mailgun_pass
GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo
EOF
        
        echo "✅ Mailgun configured!"
        ;;
        
    4)
        echo ""
        echo "📧 Ethereal (Testing Only)"
        echo "========================="
        echo "This will use test emails that are captured but not sent to real users."
        echo ""
        
        # Create .env file with no email settings (will use Ethereal)
        cat > .env << EOF
GOOGLE_AI_API_KEY=AIzaSyDjVHCP4h2pXaykmOmE-rAEOnbg3XZ-RUo
EOF
        
        echo "✅ Ethereal test emails configured!"
        ;;
        
    *)
        echo "❌ Invalid choice. Exiting."
        exit 1
        ;;
esac

echo ""
echo "📁 Created .env file with your settings"
echo ""

# Show current settings
echo "Current environment variables:"
if [ -f ".env" ]; then
    cat .env
else
    echo "No .env file found"
fi

echo ""
echo "🚀 To start the server with these settings:"
echo "   node backend/server.js"
echo ""
echo "🔍 To verify settings:"
echo "   node email-test.js"
echo ""
echo "✅ Setup complete!"
