const Razorpay = require('razorpay');

// Test Razorpay configuration
async function testRazorpayConfig() {
    try {
        console.log('Testing Razorpay configuration...');
        
        // Initialize Razorpay with your credentials
        const razorpay = new Razorpay({
            key_id: 'rzp_test_SSyqrcQxKnEy2z',
            key_secret: 'Fr2dMpnpcSWFeCXpRyj75Hvt'
        });

        console.log('Razorpay initialized with:', {
            key_id: razorpay.key_id
        });

        // Test creating a small order
        const options = {
            amount: 100, // 1 rupee in paise
            currency: 'INR',
            receipt: 'test_receipt',
            notes: {
                test: 'true'
            }
        };

        console.log('Creating test order...');
        const order = await razorpay.orders.create(options);
        
        console.log('Test order created successfully:', {
            id: order.id,
            amount: order.amount,
            currency: order.currency,
            status: order.status
        });

        // Test signature generation
        const crypto = require('crypto');
        const testPaymentId = 'pay_test123';
        const testOrderId = order.id;
        const testSignature = crypto.createHmac('sha256', razorpay.key_secret)
            .update(`${testOrderId}|${testPaymentId}`)
            .digest('hex');

        console.log('Signature generation test:', {
            orderId: testOrderId,
            paymentId: testPaymentId,
            signature: testSignature
        });

        console.log('✅ Razorpay configuration test passed!');
        
    } catch (error) {
        console.error('❌ Razorpay configuration test failed:', error.message);
    }
}

testRazorpayConfig();
