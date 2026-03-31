const crypto = require('crypto');

// Test signature verification with actual Razorpay keys
const razorpay_key_secret = 'Fr2dMpnpcSWFeCXpRyj75Hvt';
const test_order_id = 'order_ST2ECQL6L7Bhqa';
const test_payment_id = 'pay_test123';

// Generate signature
const signature = crypto.createHmac('sha256', razorpay_key_secret)
    .update(`${test_order_id}|${test_payment_id}`)
    .digest('hex');

console.log('Signature Verification Test:');
console.log('Order ID:', test_order_id);
console.log('Payment ID:', test_payment_id);
console.log('Generated Signature:', signature);
console.log('Key Secret (first 10 chars):', razorpay_key_secret.substring(0, 10));

// Test with different payment ID
const test_payment_id_2 = 'pay_sim_1773900171009';
const signature_2 = crypto.createHmac('sha256', razorpay_key_secret)
    .update(`${test_order_id}|${test_payment_id_2}`)
    .digest('hex');

console.log('\nTest with simulated payment ID:');
console.log('Payment ID:', test_payment_id_2);
console.log('Generated Signature:', signature_2);
