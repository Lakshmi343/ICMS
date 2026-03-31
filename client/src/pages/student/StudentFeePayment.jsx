import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    DollarSign,
    AlertCircle,
    Calendar,
    CheckCircle,
    XCircle,
    Clock,
    CreditCard,
    Download,
    RefreshCw
} from 'lucide-react';

const StudentFeePayment = () => {
    const { user, token, refreshUser } = useAuth();
    const [feePayments, setFeePayments] = useState([]);
    const [studentInfo, setStudentInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [debugMode, setDebugMode] = useState(false); // Debug mode toggle

    useEffect(() => {
        fetchMyFees();
    }, []);

    const fetchMyFees = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get('/fee/my-fees', token);
            console.log('Student fees response:', response);
            console.log('Student info from response:', response.studentInfo);
            console.log('Fee payments from response:', response.feePayments);
            
            setFeePayments(response.feePayments || []);
            setStudentInfo(response.studentInfo || null);
            
            // Show debug message if no fees found
            if (!response.feePayments || response.feePayments.length === 0) {
                console.log('No fee payments found for student');
                if (response.studentInfo) {
                    setMessage({ 
                        type: 'info', 
                        text: `No fee payments found for ${response.studentInfo.degreeType} - ${response.studentInfo.department} - ${response.studentInfo.course}, Year ${response.studentInfo.year}, Semester ${response.studentInfo.semester}. Please contact admin if fees should be assigned.` 
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching student fees:', error);
            setMessage({ type: 'error', text: error.message });
        } finally {
            setLoading(false);
        }
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async (payment) => {
        try {
            setMessage({ type: '', text: '' });
            const amount = payment.balanceAmount;

            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded) {
                setMessage({ type: 'error', text: 'Failed to load payment gateway. Please check your internet connection.' });
                return;
            }

            // Create Order
            const orderRes = await ApiService.post('/fee/create-order', {
                feePaymentId: payment._id,
                amount
            }, token);

            if (!orderRes.success) {
                setMessage({ type: 'error', text: orderRes.message || 'Failed to initialize payment.' });
                return;
            }

            const options = {
                key: 'rzp_test_SSyqrcQxKnEy2z', // Use the correct test key directly
                amount: orderRes.order.amount,
                currency: "INR",
                name: "ICMS Fee Payment",
                description: `Fee payment for ${payment.feeStructure?.name}`,
                order_id: orderRes.order.id,
                handler: async function (response) {
                    try {
                        console.log('Sending verification to backend:', {
                            feePaymentId: payment._id,
                            amount,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                        });
                        
                        // Verify and record payment
                        const verifyRes = await ApiService.post('/fee/pay-online', {
                            feePaymentId: payment._id,
                            amount,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature,
                        }, token);

                        if (verifyRes.success) {
                            setMessage({ type: 'success', text: 'Payment successful!' });
                            fetchMyFees(); // Refresh data
                            await refreshUser();
                        } else {
                            const errorMsg = verifyRes.message || 'Payment verification failed.';
                            console.error('Verification failed:', verifyRes);
                            setMessage({ type: 'error', text: `${errorMsg} Please contact admin if amount was deducted.` });
                        }
                    } catch (err) {
                        console.error('Payment verification error:', err);
                        setMessage({ type: 'error', text: 'Payment verification failed.' });
                    }
                },
                prefill: {
                    name: user?.name,
                    email: user?.email,
                    contact: user?.phone || '',
                },
                theme: {
                    color: "#2563EB", // blue-600
                },
                modal: {
                    ondismiss: function() {
                        setMessage({ type: 'info', text: 'Payment cancelled' });
                    }
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', function (response){
                setMessage({ type: 'error', text: response.error.description });
            });
            rzp1.open();

        } catch (error) {
            console.error('Payment error:', error);
            setMessage({ type: 'error', text: error.message || 'An error occurred during payment.' });
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'paid': return 'text-green-600 bg-green-100';
            case 'unpaid': return 'text-red-600 bg-red-100';
            case 'partial': return 'text-yellow-600 bg-yellow-100';
            case 'overdue': return 'text-red-700 bg-red-200';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'paid': return <CheckCircle size={16} />;
            case 'unpaid': return <XCircle size={16} />;
            case 'partial': return <Clock size={16} />;
            case 'overdue': return <AlertCircle size={16} />;
            default: return <Clock size={16} />;
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    };

    const getOrdinalSuffix = (num) => {
        const suffixes = ['th', 'st', 'nd', 'rd'];
        const v = num % 100;
        return suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0];
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Fee Payment</h1>
                    <p className="text-gray-500 text-sm mt-1">View and manage your fee payments</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setDebugMode(!debugMode)}
                        className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                    >
                        {debugMode ? 'Hide Debug' : 'Show Debug'}
                    </button>
                    <button
                        onClick={fetchMyFees}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Debug Information */}
            {debugMode && (
                <div className="bg-gray-100 border border-gray-300 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-gray-800 mb-2">Debug Information</h3>
                    <div className="text-xs space-y-1">
                        <p><strong>User:</strong> {user?.name} ({user?.email})</p>
                        <p><strong>Student Info:</strong> {studentInfo ? JSON.stringify(studentInfo, null, 2) : 'Not loaded'}</p>
                        <p><strong>Fee Payments Count:</strong> {feePayments.length}</p>
                        <p><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
                        <p><strong>Message:</strong> {message.text || 'None'}</p>
                        {feePayments.length > 0 && (
                            <details className="mt-2">
                                <summary className="cursor-pointer">Fee Payment Data</summary>
                                <pre className="mt-1 text-xs bg-white p-2 rounded border overflow-auto max-h-40">
                                    {JSON.stringify(feePayments, null, 2)}
                                </pre>
                            </details>
                        )}
                    </div>
                </div>
            )}

            {/* Fee Overview Summary */}
            {feePayments.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Fee Status - Current Academic Year</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="text-center">
                            <p className="text-sm text-gray-600 mb-1">Total Fees</p>
                            <p className="text-2xl font-bold text-gray-800">
                                ₹{feePayments.reduce((sum, p) => sum + (p.totalAmount || 0), 0).toLocaleString()}
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-gray-600 mb-1">Paid Amount</p>
                            <p className="text-2xl font-bold text-green-600">
                                ₹{feePayments.reduce((sum, p) => sum + (p.paidAmount || 0), 0).toLocaleString()}
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-gray-600 mb-1">Pending Amount</p>
                            <p className="text-2xl font-bold text-red-600">
                                ₹{feePayments.reduce((sum, p) => sum + (p.balanceAmount || 0), 0).toLocaleString()}
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-gray-600 mb-1">Current Semester</p>
                            <p className="text-2xl font-bold text-blue-600">
                                {studentInfo?.semester ? `${studentInfo.semester}${getOrdinalSuffix(parseInt(studentInfo.semester))} Semester` : 'N/A'}
                            </p>
                        </div>
                    </div>
                    
                    {feePayments.some(p => p.paidAmount > 0) && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600">Last Payment</p>
                                    <p className="font-medium text-gray-800">
                                        {feePayments
                                            .filter(p => p.paidAmount > 0 && p.payments && p.payments.length > 0)
                                            .sort((a, b) => new Date(b.payments[b.payments.length - 1]?.paymentDate) - new Date(a.payments[a.payments.length - 1]?.paymentDate))[0]
                                            ?.payments?.[0]?.paymentDate 
                                            ? new Date(feePayments
                                                .filter(p => p.paidAmount > 0 && p.payments && p.payments.length > 0)
                                                .sort((a, b) => new Date(b.payments[b.payments.length - 1]?.paymentDate) - new Date(a.payments[a.payments.length - 1]?.paymentDate))[0]
                                                ?.payments?.[0]?.paymentDate).toLocaleDateString()
                                            : 'N/A'}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                        <CheckCircle size={16} />
                                        <span className="ml-1">Valid</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-800 mb-1">Fee Validity Control</h3>
                                <p className="text-sm text-gray-600">
                                    Your fee payment is valid until: End of Academic Year
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Access to academic resources, examination hall tickets, and other services is regulated based on fee payment status
                                </p>
                            </div>
                            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                                Download Fee Receipt
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Student Academic Information */}
            {(studentInfo || user) && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-blue-800 mb-3">Your Academic Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div>
                            <p className="text-sm text-gray-600">Name</p>
                            <p className="font-medium text-gray-800">{studentInfo ? '' : user?.name || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Degree Type</p>
                            <p className="font-medium text-gray-800">{studentInfo?.degreeType || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Department</p>
                            <p className="font-medium text-gray-800">{studentInfo?.department || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Course</p>
                            <p className="font-medium text-gray-800">{studentInfo?.course || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Year & Semester</p>
                            <p className="font-medium text-gray-800">
                                {studentInfo?.year ? `Year ${studentInfo.year}` : 'N/A'} - {studentInfo?.semester ? `Sem ${studentInfo.semester}` : 'N/A'}
                            </p>
                        </div>
                    </div>
                    {!studentInfo && (
                        <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                            ⚠️ Academic information not fully loaded. Please refresh or contact admin.
                        </div>
                    )}
                </div>
            )}

            {message.text && (
                <div className={`p-4 rounded-lg flex items-center gap-2 ${
                    message.type === 'error' ? 'bg-red-50 text-red-700' : 
                    message.type === 'info' ? 'bg-blue-50 text-blue-700' : 
                    'bg-green-50 text-green-700'
                }`}>
                    {message.type === 'error' ? <AlertCircle size={20} /> : 
                     message.type === 'info' ? <AlertCircle size={20} /> : 
                     <CheckCircle size={20} />}
                    <span className="font-medium">{message.text}</span>
                </div>
            )}

            {loading ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <div className="text-gray-500">Loading fee details...</div>
                </div>
            ) : feePayments.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <DollarSign size={48} className="mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500">No fee records found</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {feePayments.map((payment) => (
                        <div key={payment._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        {payment.feeStructure?.name || 'Fee Structure'}
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        {payment.feeStructure?.degreeType?.name || 'N/A'} - {payment.feeStructure?.department?.name || 'N/A'} - {payment.feeStructure?.course?.name || 'N/A'} | {payment.academicYear || 'N/A'} - Semester {payment.semester || 'N/A'}
                                    </p>
                                </div>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(payment.paymentStatus)}`}>
                                    {getStatusIcon(payment.paymentStatus)}
                                    <span className="ml-1 capitalize">{payment.paymentStatus || 'unknown'}</span>
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                                    <p className="text-xl font-semibold text-gray-800">
                                        {formatCurrency(payment.totalAmount || 0)}
                                    </p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Paid Amount</p>
                                    <p className="text-xl font-semibold text-green-600">
                                        {formatCurrency(payment.paidAmount || 0)}
                                    </p>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="text-sm text-gray-600 mb-1">Balance Amount</p>
                                    <p className="text-xl font-semibold text-red-600">
                                        {formatCurrency(payment.balanceAmount || 0)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Calendar size={16} />
                                    <span>
                                        Due Date: {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : 'Not set'}
                                    </span>
                                </div>
                                {payment.paymentStatus === 'overdue' && (
                                    <div className="text-sm text-red-600">
                                        Late Fee Applied: {formatCurrency(payment.lateFeeApplied || 0)}
                                    </div>
                                )}
                            </div>

                            {payment.feeStructure?.feeComponents && payment.feeStructure.feeComponents.length > 0 && (
                                <div className="border-t pt-4">
                                    <h4 className="font-medium text-gray-800 mb-2">Fee Breakdown</h4>
                                    <div className="space-y-2">
                                        {payment.feeStructure.feeComponents.map((component, index) => (
                                            <div key={index} className="flex justify-between text-sm">
                                                <span className="text-gray-600">{component.name || 'Component'}</span>
                                                <span className="font-medium">{formatCurrency(component.amount || 0)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {payment.payments && payment.payments.length > 0 && (
                                <div className="border-t pt-4 mt-4">
                                    <h4 className="font-medium text-gray-800 mb-2">Payment History</h4>
                                    <div className="space-y-2">
                                        {payment.payments.map((paymentRecord, index) => (
                                            <div key={index} className="bg-gray-50 p-3 rounded-lg">
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-medium text-gray-800">{formatCurrency(paymentRecord.amount || 0)}</p>
                                                        <p className="text-sm text-gray-600">
                                                            {paymentRecord.paymentMethod || 'Unknown'} - {paymentRecord.paymentDate ? new Date(paymentRecord.paymentDate).toLocaleDateString() : 'Date not set'}
                                                        </p>
                                                        {paymentRecord.transactionId && (
                                                            <p className="text-sm text-gray-600">Transaction ID: {paymentRecord.transactionId}</p>
                                                        )}
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm text-gray-600">Receipt: {paymentRecord.receiptNumber || 'N/A'}</p>
                                                        <button className="text-blue-600 hover:text-blue-800 text-sm">
                                                            <Download size={16} className="inline mr-1" />
                                                            Download
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {(payment.balanceAmount || 0) > 0 && (
                                <div className="border-t pt-4 mt-4 flex justify-end">
                                    <button 
                                        onClick={() => handlePayment(payment)}
                                        className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium shadow-sm">
                                        Pay Now
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StudentFeePayment;
