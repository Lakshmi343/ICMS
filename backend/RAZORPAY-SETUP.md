# Razorpay Payment Integration Setup Guide

## Overview
ICMS now supports Razorpay payment integration for online fee payments. Students can pay their fees securely using Razorpay's payment gateway.

## Features
- ✅ Secure payment processing
- ✅ Automatic payment verification
- ✅ Receipt generation
- ✅ Payment history tracking
- ✅ Real-time balance updates
- ✅ Support for partial payments

## Setup Instructions

### 1. Backend Setup

#### Install Razorpay Package
```bash
cd backend
npm install razorpay
```

#### Environment Variables
Create or update `.env` file in backend:
```env
# Razorpay Payment Gateway
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

#### Get Razorpay Credentials
1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Go to Settings → API Keys
3. Generate new API keys (Test Mode for development)
4. Copy Key ID and Key Secret

### 2. Frontend Setup

#### Environment Variables
Create `.env` file in client directory:
```env
# Razorpay Payment Gateway
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 3. Database Models

#### PaymentReceipt Model
- Automatically creates payment receipts
- Tracks transaction details
- Generates unique receipt numbers
- Supports receipt downloads

## Payment Flow

### 1. Student Initiates Payment
1. Student navigates to `/student/fee-management`
2. Clicks "Pay Online" for outstanding fees
3. System validates payment eligibility

### 2. Order Creation
```javascript
POST /api/fee/create-order
{
  "feePaymentId": "payment_id",
  "amount": 5000
}
```

### 3. Razorpay Payment
- Opens Razorpay checkout modal
- Student completes payment
- Razorpay returns payment details

### 4. Payment Verification
```javascript
POST /api/fee/pay-online
{
  "feePaymentId": "payment_id",
  "amount": 5000,
  "razorpay_payment_id": "pay_123",
  "razorpay_order_id": "order_123",
  "razorpay_signature": "signature_123"
}
```

### 5. System Updates
- Updates fee payment balance
- Creates payment receipt
- Updates student payment history
- Sends confirmation notification

## API Endpoints

### Create Payment Order
```
POST /api/fee/create-order
Authorization: Bearer <token>
```

### Verify Payment
```
POST /api/fee/pay-online
Authorization: Bearer <token>
```

### Get Payment History
```
GET /api/fee/my-fees
Authorization: Bearer <token>
```

## Security Features

### 1. Signature Verification
- HMAC SHA256 signature validation
- Prevents payment tampering
- Ensures payment authenticity

### 2. Order Validation
- Validates fee payment ownership
- Checks outstanding balance
- Prevents duplicate payments

### 3. Payment Confirmation
- Verifies payment status with Razorpay
- Only processes successful payments
- Automatic rollback on failures

## Testing

### Test Mode
Use Razorpay test credentials:
```env
RAZORPAY_KEY_ID=rzp_test_1234567890abcdef
RAZORPAY_KEY_SECRET=rzp_test_1234567890abcdef
```

### Test Cards
Use Razorpay test cards for payment testing:
- Card Number: 4111 1111 1111 1111
- Expiry: Any future date
- CVV: Any 3 digits
- OTP: 123456

## Error Handling

### Common Errors
1. **Invalid Signature**: Payment verification failed
2. **Payment Failed**: Razorpay payment unsuccessful
3. **Insufficient Balance**: No outstanding amount
4. **Network Error**: Connection issues

### Error Messages
- Clear error messages for students
- Detailed logging for administrators
- Automatic retry mechanisms

## Monitoring

### Payment Analytics
- Track payment success rates
- Monitor transaction volumes
- Identify payment failures

### Admin Dashboard
- View all payment transactions
- Export payment reports
- Manage payment receipts

## Production Deployment

### Live Mode Setup
1. Activate Razorpay live account
2. Update environment variables with live keys
3. Configure webhook endpoints
4. Set up payment notifications

### Security Best Practices
- Never expose key secrets in frontend
- Use HTTPS for all payment endpoints
- Implement rate limiting
- Regular security audits

## Troubleshooting

### Common Issues
1. **Payment not reflecting**: Check payment verification logs
2. **Razorpay not loading**: Verify script loading
3. **Order creation failed**: Check backend configuration
4. **Signature mismatch**: Verify key configuration

### Debug Steps
1. Check browser console for JavaScript errors
2. Verify backend logs for API errors
3. Test with Razorpay test mode
4. Check environment variable configuration

## Support

For Razorpay-specific issues:
- [Razorpay Documentation](https://razorpay.com/docs/)
- [Razorpay Support](https://razorpay.com/support/)

For ICMS integration issues:
- Check application logs
- Verify database connections
- Test API endpoints separately
