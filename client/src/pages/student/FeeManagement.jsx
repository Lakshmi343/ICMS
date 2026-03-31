import React, { useState, useEffect, useMemo } from 'react';
import { CreditCard, Receipt, Download, Calendar, AlertCircle, CheckCircle, Clock, DollarSign, ArrowRight, ShieldCheck, FileText, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFees } from '../../hooks/useApi';
import ApiService from '../../services/api';

const FeeManagement = () => {
  const { user, token, refreshUser } = useAuth();
  const { feePayments, studentInfo, loading, error, fetchMyFees, payFeeOnline } = useFees(token);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);
  const [payingFee, setPayingFee] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const validFeePayments = useMemo(() => {
    return feePayments.filter(fp => fp.feeStructure);
  }, [feePayments]);

  useEffect(() => {
    if (studentInfo?.semester) {
      const normalizedSemester = studentInfo.semester.toString().replace('Semester ', '');
      setSelectedSemester(normalizedSemester);
    }
  }, [studentInfo]);

  const currentFeePayment = useMemo(() => {
    if (!validFeePayments.length) return null;
    const normalizedSelected = selectedSemester?.toString().replace('Semester ', '');
    return validFeePayments.find(fp =>
      fp.feeStructure?.semester?.toString().replace('Semester ', '') === normalizedSelected
    ) || validFeePayments[0];
  }, [validFeePayments, selectedSemester]);

  const globalFeeStatus = useMemo(() => {
    let totalFees = 0;
    let paidAmount = 0;
    let pendingAmount = 0;
    let nextDueDate = null;
    let hasOverdue = false;
    let lastPaymentDateStr = 'No payments yet';
    let latestPaymentTime = 0;

    validFeePayments.forEach(fp => {
      totalFees += fp.totalAmount;
      paidAmount += fp.paidAmount;
      pendingAmount += fp.balanceAmount;
      
      const dueDate = new Date(fp.dueDate || fp.feeStructure?.dueDate);
      
      if (fp.balanceAmount > 0) {
        if (!nextDueDate || dueDate < nextDueDate) {
          nextDueDate = dueDate;
        }
        if (new Date() > dueDate) {
          hasOverdue = true;
        }
      }

      if (fp.payments?.length > 0) {
        const lastP = new Date(fp.payments[fp.payments.length - 1].paymentDate);
        if (lastP.getTime() > latestPaymentTime) {
          latestPaymentTime = lastP.getTime();
          lastPaymentDateStr = lastP.toLocaleDateString();
        }
      }
    });

    return {
      totalFees,
      paidAmount,
      pendingAmount,
      lastPaymentDate: lastPaymentDateStr,
      nextDueDate: nextDueDate ? nextDueDate.toLocaleDateString() : '-',
      validityStatus: pendingAmount === 0 ? 'Valid' : (hasOverdue ? 'Expired' : 'Pending'),
      hasOverdue
    };
  }, [validFeePayments]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Success':
      case 'paid': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'Pending':
      case 'partial':
      case 'unpaid': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'Failed':
      case 'overdue': return 'text-rose-600 bg-rose-50 border-rose-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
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

  const handlePayNow = async () => {
    if (!payingFee) return;
    
    setPaymentLoading(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load payment gateway. Please check your internet connection.');
      }

      // Create Order
      const orderRes = await ApiService.post('/fee/create-order', {
        feePaymentId: payingFee._id,
        amount: payingFee.balanceAmount
      }, token);

      if (!orderRes.success) {
        throw new Error(orderRes.message || 'Failed to initialize payment.');
      }

      const options = {
        key: 'rzp_test_SSyqrcQxKnEy2z', // Use the correct Razorpay test key
        amount: orderRes.order.amount,
        currency: "INR",
        name: "ICMS Fee Payment",
        description: `Fee payment for ${payingFee.feeStructure?.name}`,
        order_id: orderRes.order.id,
        handler: async function (response) {
          try {
            console.log('Razorpay response received:', response);
            // Verify and record payment using the hook's method which also refreshes
            await payFeeOnline({
              feePaymentId: payingFee._id,
              amount: payingFee.balanceAmount,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            
            setSuccessMessage('Payment processed successfully! Your records have been updated.');
            setShowPayModal(false);
            setPayingFee(null);
            setTimeout(() => setSuccessMessage(null), 5000);
            fetchMyFees();
            await refreshUser();
          } catch (err) {
            console.error('Payment verification failed:', err);
            alert('Payment verification failed: ' + (err.message || 'Unknown error'));
          } finally {
            setPaymentLoading(false);
          }
        },
        prefill: {
          name: user?.name || "Student",
          email: user?.email || "",
          contact: user?.phone || "",
        },
        theme: {
          color: "#2563EB", // Use Blue-600 to match dashboard
        },
        modal: {
          ondismiss: function() {
            setPaymentLoading(false);
          }
        }
      };

      const rzp1 = new window.Razorpay(options);
      rzp1.on('payment.failed', function (response){
        alert(response.error.description);
        setPaymentLoading(false);
      });
      rzp1.open();

    } catch (err) {
      console.error('Payment initialization failed:', err);
      alert(err.message || 'Payment initialization failed. Please try again.');
      setPaymentLoading(false);
    }
  };

  const downloadReceipt = (payment, record) => {
    const receiptContent = `
      <html>
        <head>
          <title>Fee Receipt - ${record.receiptNumber || 'N/A'}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; }
            .title { font-size: 24px; font-weight: bold; color: #4f46e5; margin: 0; }
            .subtitle { font-size: 14px; color: #666; margin-top: 5px; }
            .details-table { wwidth: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .details-table th, .details-table td { text-align: left; padding: 12px; border-bottom: 1px solid #eee; }
            .details-table th { width: 30%; color: #666; font-weight: normal; }
            .details-table td { font-weight: bold; }
            .amount-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; text-align: center; }
            .amount-val { font-size: 32px; font-weight: bold; color: #10b981; margin: 10px 0; }
            .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">Official Fee Receipt</h1>
            <p class="subtitle">Institute Campus Management System</p>
          </div>
          
          <table class="details-table" style="width: 100%;">
            <tr>
              <th>Receipt Number</th>
              <td>${record.receiptNumber || 'N/A'}</td>
            </tr>
            <tr>
              <th>Student Name</th>
              <td>${user?.name || 'N/A'} (${user?.email || 'N/A'})</td>
            </tr>
            <tr>
              <th>Date of Payment</th>
              <td>${new Date(record.paymentDate).toLocaleString()}</td>
            </tr>
            <tr>
              <th>Fee Structure</th>
              <td>${payment.feeStructure?.name} (Semester ${payment.feeStructure?.semester})</td>
            </tr>
            <tr>
              <th>Payment Method</th>
              <td style="text-transform: capitalize;">${record.paymentMethod || 'Online'}</td>
            </tr>
            <tr>
              <th>Transaction ID</th>
              <td>${record.transactionId || 'N/A'}</td>
            </tr>
          </table>

          <div class="amount-box">
            <div>Amount Paid</div>
            <div class="amount-val">Rs. ${record.amount.toLocaleString('en-IN')}</div>
            <div style="color: #64748b; font-size: 14px; font-weight: bold;">SUCCESSFUL & VERIFIED</div>
          </div>

          <div class="footer">
            This is a computer generated receipt and does not require a physical signature.<br>
            Generated on ${new Date().toLocaleString()}
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(receiptContent);
    printWindow.document.close();
    
    // Give time for styles to load
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 250);
  };

  const getValidityColor = (status) => {
    switch (status) {
      case 'Valid': return 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-emerald-200';
      case 'Pending': return 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-amber-200';
      case 'Expired': return 'bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-rose-200';
      default: return 'bg-slate-200 text-slate-700';
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="relative">
        <div className="absolute inset-0 rounded-full blur-xl bg-blue-500/20 animate-pulse"></div>
        <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin relative z-10"></div>
      </div>
      <p className="text-gray-500 font-medium">Loading your financial records...</p>
    </div>
  );

  if (error) return (
    <div className="p-8 max-w-lg mx-auto mt-12 bg-rose-50 border border-rose-200 rounded-2xl text-center shadow-lg shadow-rose-100/50">
      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-rose-100">
        <AlertCircle className="w-8 h-8 text-rose-500" />
      </div>
      <h3 className="text-lg font-bold text-rose-800 mb-2">Failed to load fee details</h3>
      <p className="text-rose-600 mb-6">{error}</p>
      <button onClick={() => fetchMyFees()} className="px-6 py-2.5 bg-rose-600 text-white font-medium rounded-xl hover:bg-rose-700 transition-colors shadow-sm focus:ring-4 ring-rose-200">
        Try Again
      </button>
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Premium Header */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-10 text-white shadow-2xl shadow-indigo-900/20">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/20 rounded-full blur-3xl translate-y-1/4 -translate-x-1/4"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
                <Receipt className="w-6 h-6 text-indigo-200" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">Financial Hub</h1>
            </div>
            <p className="text-indigo-200/80 max-w-xl text-lg font-medium">
              Manage your semester fees, view detailed receipts, and maintain your academic standing seamlessly.
            </p>
          </div>

          {/* Validity Badge */}
          {validFeePayments.length > 0 && (
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl flex items-center gap-4 shadow-xl">
              <div className="p-3 bg-white/10 rounded-full relative">
                {globalFeeStatus.validityStatus === 'Valid' ? <ShieldCheck className="w-8 h-8 text-emerald-400" /> :
                  globalFeeStatus.validityStatus === 'Pending' ? <Clock className="w-8 h-8 text-amber-400" /> :
                    <AlertCircle className="w-8 h-8 text-rose-400" />}
              </div>
              <div>
                <p className="text-sm font-medium text-white/60 mb-1">Account Status</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold tracking-wide">{globalFeeStatus.validityStatus}</span>
                  <div className={`w-2 h-2 rounded-full ${globalFeeStatus.validityStatus === 'Valid' ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]' : globalFeeStatus.validityStatus === 'Pending' ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]' : 'bg-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.8)]'}`}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Success Message Banner */}
      {successMessage && (
        <div className="animate-in fade-in slide-in-from-top duration-500 fixed top-6 right-6 z-50 bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
          <CheckCircle className="w-6 h-6" />
          <p className="font-bold">{successMessage}</p>
        </div>
      )}

      {/* Futuristic Tabs */}
      <div className="flex bg-slate-100/80 backdrop-blur-md p-1.5 rounded-2xl space-x-2 overflow-x-auto hide-scrollbar border border-slate-200/50 shadow-sm sticky top-[72px] z-30">
        {[
          { id: 'overview', icon: DollarSign, label: 'Fee Overview' },
          { id: 'structure', icon: FileText, label: 'Fee Structure' },
          { id: 'history', icon: Clock, label: 'Payment History' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-300 whitespace-nowrap ${activeTab === tab.id
              ? 'bg-white text-indigo-600 shadow-md shadow-slate-200/50 scale-[1.02]'
              : 'text-slate-500 hover:text-slate-800 hover:bg-white/60'
              }`}
          >
            <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400'}`} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'overview' && (
          <div className="animate-fade-in space-y-8">
            {feePayments.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 shadow-sm">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">No Fee Records Found</h3>
                <p className="text-slate-500 max-w-md mx-auto">You currently have no fee structures assigned to your academic profile. If you believe this is an error, please contact the administration.</p>
              </div>
            ) : (
              <>
                {/* Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Total Fees', value: globalFeeStatus.totalFees, subtitle: 'Total Assigned', bg: 'bg-white', text: 'text-indigo-600', icon: DollarSign, isMoney: true },
                    { label: 'Total Paid', value: globalFeeStatus.paidAmount, subtitle: `Last: ${globalFeeStatus.lastPaymentDate}`, bg: 'bg-emerald-50/50', text: 'text-emerald-600', icon: CheckCircle, isMoney: true },
                    { label: 'Pending Dues', value: globalFeeStatus.pendingAmount, subtitle: `Due by ${globalFeeStatus.nextDueDate}`, bg: 'bg-rose-50/50', text: 'text-rose-600', icon: AlertCircle, isMoney: true },
                    { label: 'Active Fees', value: validFeePayments.length, subtitle: `${validFeePayments.filter(f=>f.balanceAmount > 0).length} Pending`, bg: 'bg-slate-50/50', text: 'text-slate-800', icon: Calendar, isMoney: false }
                  ].map((stat, i) => (
                    <div key={i} className={`p-6 rounded-3xl border border-slate-200 overflow-hidden relative group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${stat.bg}`}>
                      <div className="absolute top-0 right-0 p-6 opacity-5 transform group-hover:scale-110 transition-transform duration-500">
                        <stat.icon className="w-24 h-24" />
                      </div>
                      <p className="text-slate-500 font-medium text-sm mb-3 uppercase tracking-wider">{stat.label}</p>
                      <div className={`text-4xl font-extrabold mb-2 tracking-tight ${stat.text}`}>
                        {stat.isMoney ? <span className="text-2xl mr-1 text-opacity-60">₹</span> : ''}
                        {stat.isMoney ? stat.value.toLocaleString('en-IN') : stat.value}
                      </div>
                      <p className="text-sm font-medium text-slate-600 bg-white/60 inline-flex px-3 py-1 rounded-full backdrop-blur-sm">{stat.subtitle}</p>
                    </div>
                  ))}
                </div>

                {/* Main Action Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 content-start">

                  {/* Pending Fees List */}
                  <div className="col-span-1 lg:col-span-2 space-y-4">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6 border-b border-slate-200 pb-4">Pending Dues & Payment Gateway</h2>
                    {validFeePayments.filter(fp => fp.balanceAmount > 0).length === 0 ? (
                      <div className="bg-white rounded-3xl border border-dashed border-slate-300 shadow-sm p-12 text-center">
                        <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                        <h3 className="font-bold text-slate-900 text-xl tracking-tight mb-2">All Cleared!</h3>
                        <p className="text-slate-500">You do not have any pending fee payments at the moment.</p>
                      </div>
                    ) : (
                      validFeePayments.filter(fp => fp.balanceAmount > 0).map(fp => {
                        const isOverdue = new Date() > new Date(fp.dueDate || fp.feeStructure?.dueDate);
                        return (
                          <div key={fp._id} className={`bg-white rounded-3xl border ${isOverdue ? 'border-rose-300 shadow-rose-100 hover:shadow-rose-200' : 'border-slate-200 hover:shadow-indigo-50'} shadow-sm p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden transition-all duration-300 group`}>
                            {isOverdue && (
                              <div className="absolute top-0 right-0 bg-gradient-to-l from-rose-500 to-rose-600 text-white text-[10px] font-black px-4 py-1.5 rounded-bl-2xl uppercase tracking-widest shadow-md">
                                Overdue
                              </div>
                            )}
                            <div className="flex-1 flex gap-4 w-full">
                              <div className={`p-4 rounded-2xl h-fit border ${isOverdue ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-slate-50 border-slate-100 text-indigo-600'}`}>
                                <CreditCard className="w-6 h-6" />
                              </div>
                              <div className="pt-1">
                                <h3 className="font-bold text-slate-900 text-lg leading-tight group-hover:text-indigo-700 transition-colors">{fp.feeStructure?.name}</h3>
                                <p className="text-sm font-medium text-slate-500 mt-1 flex items-center gap-2">
                                  <span>Sem {fp.feeStructure?.semester}</span>
                                  <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                  <span className={isOverdue ? 'text-rose-500 font-bold flex items-center gap-1' : ''}>
                                    {isOverdue && <AlertCircle className="w-3 h-3" />}
                                    Due: {new Date(fp.dueDate || fp.feeStructure?.dueDate).toLocaleDateString()}
                                  </span>
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto pt-4 md:pt-0 border-t md:border-0 border-slate-100">
                              <div className="text-center sm:text-right w-full sm:w-auto">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Pending Amount</p>
                                <p className={`text-2xl font-black ${isOverdue ? 'text-rose-600' : 'text-slate-900'}`}>₹{fp.balanceAmount.toLocaleString('en-IN')}</p>
                              </div>
                              <button 
                                onClick={() => { setPayingFee(fp); setShowPayModal(true); }}
                                className={`w-full sm:w-auto px-8 py-3.5 text-white font-bold rounded-xl shadow-lg hover:-translate-y-1 transition-all shrink-0 flex items-center justify-center gap-2 ${isOverdue ? 'bg-gradient-to-r from-rose-500 to-rose-600 shadow-rose-200/50 focus:ring-rose-500' : 'bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-indigo-200/50 hover:shadow-indigo-300/50 focus:ring-indigo-500'}`}
                              >
                                Pay Now <ArrowRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Validity Info Card */}
                  <div className="col-span-1 bg-gradient-to-b from-slate-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
                    <div className="relative z-10 flex flex-col h-full justify-between">
                      <div>
                        <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center mb-6">
                          <ShieldCheck className="w-6 h-6 text-emerald-400" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Academic Access control</h3>
                        <p className="text-slate-300 leading-relaxed text-sm mb-6">
                          Your access to institution resources, examination halls, and library systems is actively linked to your fee clearance status.
                        </p>
                      </div>

                      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-slate-400 text-sm font-medium">Clearance</span>
                          <span className={`${globalFeeStatus.validityStatus === 'Valid' ? 'text-emerald-400' : 'text-amber-400'} font-bold`}>{globalFeeStatus.validityStatus}</span>
                        </div>
                        <div className="w-full bg-slate-700/50 rounded-full h-2">
                          <div className={`h-2 rounded-full transition-all duration-1000 ${globalFeeStatus.validityStatus === 'Valid' ? 'bg-emerald-400 w-full' : (globalFeeStatus.validityStatus === 'Pending' ? 'bg-amber-400 w-1/2' : 'bg-rose-500 w-1/4')}`}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </>
            )}
          </div>
        )}

        {/* STRUCTURE TAB */}
        {activeTab === 'structure' && (
          <div className="animate-fade-in space-y-6">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
              <span className="font-semibold text-slate-700 ml-2">Select Semester Filter</span>
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="px-6 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all outline-none"
              >
                {validFeePayments.map(fp => (
                  <option key={fp._id} value={fp.feeStructure?.semester}>Semester {fp.feeStructure?.semester}</option>
                ))}
              </select>
            </div>

            {!currentFeePayment ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No detailed structure found for the selected filter.</p>
              </div>
            ) : (
              <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold tracking-wider uppercase mb-3">Official Fee Breakdown</span>
                      <h3 className="text-2xl font-extrabold text-slate-900">{currentFeePayment.feeStructure?.name}</h3>
                      <p className="text-slate-500 mt-1">{studentInfo?.department} • Year {studentInfo?.year} • Sem {currentFeePayment.feeStructure?.semester}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Gross Total Amount</p>
                      <div className="text-4xl font-black text-indigo-600 tracking-tight">₹{currentFeePayment.totalAmount.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                </div>

                <div className="p-8">
                  <h4 className="font-bold text-slate-800 text-lg mb-6 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-indigo-500" /> Applicable Fee Components
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {currentFeePayment.feeStructure?.feeComponents?.map((item, index) => (
                      <div key={index} className="flex flex-col justify-between p-6 bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/50 transition-all group">
                        <div className="mb-6">
                          <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 mb-4 group-hover:scale-110 transition-transform">
                            <span className="font-bold text-slate-400">{index + 1}</span>
                          </div>
                          <h5 className="font-bold text-slate-800 text-lg">{item.name}</h5>
                          {item.description && <p className="text-sm text-slate-500 mt-1 line-clamp-2">{item.description}</p>}
                          <span className={`inline-block mt-3 px-2.5 py-1 text-xs font-bold rounded-full ${item.isRefundable ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                            {item.isRefundable ? 'Refundable Deposit' : 'Non-Refundable'}
                          </span>
                        </div>
                        <div className="mt-auto border-t border-slate-100 pt-4 flex justify-between items-center">
                          <span className="text-slate-500 font-medium text-sm">Amount</span>
                          <span className="text-xl font-bold text-slate-900">₹{item.amount.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 bg-amber-50 rounded-2xl p-6 border border-amber-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex gap-4">
                      <div className="p-2 bg-amber-100 text-amber-600 rounded-xl mt-1 h-fit"><AlertCircle className="w-6 h-6" /></div>
                      <div>
                        <h4 className="font-bold text-amber-900 text-lg">Terms & Due Dates</h4>
                        <p className="text-amber-800/80 text-sm mt-1 max-w-xl">
                          Please assure that all fees are paid strictly before the due date to avoid punitive late fees.
                          Late fee policy strictly applies.
                        </p>
                      </div>
                    </div>
                    <div className="bg-white px-6 py-4 rounded-xl shadow-sm border border-amber-100 text-center w-full md:w-auto shrink-0">
                      <p className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Official Due Date</p>
                      <p className="text-lg font-black text-amber-700">{new Date(currentFeePayment.feeStructure?.dueDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div className="animate-fade-in space-y-6">
            {!currentFeePayment?.payments?.length ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                <Receipt className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-800 mb-2">No Transactions Found</h3>
                <p className="text-slate-500">You haven't made any payment transactions for this semester yet.</p>
              </div>
            ) : (
              <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">Payment Ledger</h3>
                    <p className="text-slate-500 mt-1">A detailed record of all successfully cleared transactions.</p>
                  </div>
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 font-semibold text-slate-700 rounded-xl hover:bg-slate-200 transition-colors">
                    <Download className="w-4 h-4" /> Download Statement
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50">
                        <th className="py-5 px-8 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 whitespace-nowrap">Receipt No.</th>
                        <th className="py-5 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100">Date Paid</th>
                        <th className="py-5 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100">Method</th>
                        <th className="py-5 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 text-right">Amount</th>
                        <th className="py-5 px-8 text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentFeePayment.payments.map((payment, index) => (
                        <tr key={index} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="py-5 px-8">
                            <div className="font-mono text-sm font-semibold text-slate-800 bg-slate-100 inline-block px-3 py-1 rounded-md">{payment.receiptNumber || `RCPT-00${index + 1}`}</div>
                          </td>
                          <td className="py-5 px-6">
                            <div className="font-medium text-slate-700">{new Date(payment.paymentDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                            <div className="text-xs text-slate-400 mt-0.5">{new Date(payment.paymentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          </td>
                          <td className="py-5 px-6">
                            <div className="flex items-center gap-2">
                              {payment.paymentMethod === 'online' ? <CreditCard className="w-4 h-4 text-indigo-500" /> : <DollarSign className="w-4 h-4 text-emerald-500" />}
                              <span className="font-semibold text-slate-700 capitalize">{payment.paymentMethod}</span>
                            </div>
                          </td>
                          <td className="py-5 px-6 text-right">
                            <span className="font-bold text-lg text-emerald-600">₹{payment.amount.toLocaleString('en-IN')}</span>
                          </td>
                          <td className="py-5 px-8 text-center">
                            <button 
                              onClick={() => downloadReceipt(currentFeePayment, payment)}
                              className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors inline-block" 
                              title="Download Official PDF Receipt"
                            >
                              <Download className="w-5 h-5 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      {/* Root div continues to include the modal */}

    {/* PAYMENT MODAL */}
    {showPayModal && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => !paymentLoading && setShowPayModal(false)}></div>
        <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="p-10">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-slate-900">Checkout</h2>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
                <ShieldCheck className="w-6 h-6" />
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Selected Item</p>
                <h3 className="font-bold text-slate-900 text-lg">{payingFee?.feeStructure?.name}</h3>
                <p className="text-slate-500 text-sm mt-1">Semester {payingFee?.feeStructure?.semester}</p>
              </div>

              <div className="flex justify-between items-center px-2">
                <span className="font-bold text-slate-500 uppercase text-xs tracking-widest">Amount to Pay</span>
                <span className="text-3xl font-black text-indigo-600">₹{payingFee?.balanceAmount?.toLocaleString('en-IN')}</span>
              </div>

              <div className="pt-4">
                <button 
                  onClick={handlePayNow}
                  disabled={paymentLoading}
                  className="w-full py-5 bg-slate-900 text-white font-black text-lg rounded-[1.5rem] hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {paymentLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>Secure Instant Pay <ArrowRight className="w-5 h-5" /></>
                  )}
                </button>
                <button 
                  onClick={() => setShowPayModal(false)}
                  disabled={paymentLoading}
                  className="w-full mt-4 py-3 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors"
                >
                  Cancel and Return
                </button>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-6 opacity-30">
              <span className="text-[10px] font-black uppercase tracking-tighter">Verified by Stripe</span>
              <span className="text-[10px] font-black uppercase tracking-tighter">SSL Encrypted</span>
              <span className="text-[10px] font-black uppercase tracking-tighter">256-bit Protection</span>
            </div>
          </div>
        </div>
      </div>
    )}
    </div>
  );
};

export default FeeManagement;
