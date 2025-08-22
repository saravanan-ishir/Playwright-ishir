# Email Notification Setup

## For Real Email Notifications (Gmail)

1. Set up Gmail App Password:
   - Go to your Google Account settings
   - Enable 2-factor authentication
   - Generate an App Password for "Mail"
   - Use this App Password instead of your regular password

2. Set environment variables:
   ```bash
   export EMAIL_USER=your-email@gmail.com
   export EMAIL_PASS=your-app-password
   ```

3. Restart the server:
   ```bash
   npm start
   ```

## For Testing (Ethereal)

If you don't set the environment variables, the system will automatically use Ethereal (test emails):
- Emails are captured but not sent to real users
- Preview URLs are logged to the console
- Perfect for development and testing

## Testing the System

1. Submit feedback as a tester
2. Check the server console for email logs
3. If using Ethereal, click the preview URL to see the captured email
4. If using Gmail, check the assigned developer's email inbox

## Email Types Sent

1. **Assignment Email**: Sent to developer when feedback is assigned
2. **Resolution Email**: Sent when feedback status changes (resolved/unresolved)
3. **Comment Email**: Sent when new comments are added to feedback
