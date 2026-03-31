# Fee Email Notification System Setup Guide

## Overview
This system automatically sends email notifications to students when:
1. New fees are added to the system
2. Fee due dates arrive (daily check at 9:00 AM)

## Prerequisites
1. Gmail account with app password enabled
2. MongoDB database running
3. Node.js and npm installed

## Setup Steps

### 1. Configure Gmail App Password
1. Enable 2-factor authentication on your Gmail account
2. Go to Google Account settings → Security → App passwords
3. Generate a new app password for "Mail"
4. Use this app password in the environment variables

### 2. Environment Configuration
Create a `.env` file in the backend directory:

```env
# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password

# Database
MONGODB_URI=mongodb://localhost:27017/icms

# JWT Secret
JWT_SECRET=your-jwt-secret-key

# Server Port
PORT=5000
```

### 3. Install Dependencies
```bash
cd backend
npm install nodemailer node-cron
```

### 4. Start the Server
```bash
npm run dev
```

## Features

### Fee Addition Notifications
- **Trigger**: When admin creates a new fee structure
- **Recipients**: All active students
- **Content**: Fee name, amount, due date, description
- **Timing**: Immediately after fee creation

### Due Date Reminders
- **Trigger**: Daily check at 9:00 AM
- **Recipients**: All active students
- **Content**: Urgent payment reminder, payment options
- **Timing**: On the due date

## Email Templates

### Fee Addition Email
- Professional header with college branding
- Fee details (name, amount, due date)
- Description if available
- Call-to-action button to view details
- Important notices about late payment

### Due Date Reminder Email
- Urgent red-themed header
- "TODAY" highlighted due date
- Payment options list
- Immediate call-to-action to pay

## Customization

### Email Styling
Edit the HTML templates in `services/emailService.js`:
- Change colors in the `style` attributes
- Modify logos and branding
- Adjust layout and typography

### Schedule Changes
Modify the cron schedule in `scheduleDueDateChecks()`:
```javascript
// Current: Daily at 9:00 AM
cron.schedule('0 9 * * *', async () => {

// Examples:
cron.schedule('0 8 * * *', async () => {  // 8:00 AM
cron.schedule('0 */6 * * *', async () => { // Every 6 hours
```

### Recipient Filtering
Currently sends to all active students. To filter by specific criteria:
```javascript
// Example: Only students in specific department
const students = await User.find({ 
    role: 'Student', 
    isActive: true,
    department: specificDepartmentId
});
```

## Testing

### Test Fee Addition
1. Create a new fee structure through admin panel
2. Check console for email sending logs
3. Verify students receive email notifications

### Test Due Date Reminders
1. Create a fee with today's due date
2. Wait for 9:00 AM or manually trigger the check
3. Verify reminder emails are sent

## Troubleshooting

### Common Issues
1. **Email not sending**: Check Gmail app password and network
2. **No recipients**: Verify students exist in database
3. **Scheduler not working**: Check server logs for initialization

### Debug Logging
Enable detailed logging by adding:
```javascript
console.log('Email service initialized');
console.log('Sending emails to:', students.length, 'students');
```

## Security Notes
- Never commit email credentials to version control
- Use app passwords, not regular passwords
- Consider using email service providers for production
- Monitor email sending limits

## Production Considerations
- Use professional email service (SendGrid, AWS SES)
- Implement email queue system for high volume
- Add unsubscribe mechanism
- Monitor email deliverability rates
- Set up email analytics and tracking
