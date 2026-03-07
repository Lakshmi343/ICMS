import React, { useState, useEffect, useMemo } from 'react';
import { CreditCard, Receipt, Download, Calendar, AlertCircle, CheckCircle, Clock, DollarSign, ArrowRight, ShieldCheck, FileText, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFees } from '../../hooks/useApi';

const FeeManagement = () => {
  const { token } = useAuth();
  const { feePayments, studentInfo, loading, error, fetchMyFees } = useFees(token);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSemester, setSelectedSemester] = useState('');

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

  const feeStatus = useMemo(() => {
    if (!currentFeePayment) return {
      currentSemester: '-',
      totalFees: 0,
      paidAmount: 0,
      pendingAmount: 0,
      lastPaymentDate: '-',
      validityStatus: 'N/A',
      nextDueDate: null
    };

    const lastPayment = currentFeePayment.payments?.length > 0
      ? new Date(currentFeePayment.payments[currentFeePayment.payments.length - 1].paymentDate).toLocaleDateString()
      : 'No payments yet';

    return {
      currentSemester: `Semester ${currentFeePayment.feeStructure?.semester}`,
      totalFees: currentFeePayment.totalAmount,
      paidAmount: currentFeePayment.paidAmount,
      pendingAmount: currentFeePayment.balanceAmount,
      lastPaymentDate: lastPayment,
      validityStatus: currentFeePayment.paymentStatus === 'paid' ? 'Valid' : (new Date() > new Date(currentFeePayment.dueDate) ? 'Expired' : 'Pending'),
      nextDueDate: new Date(currentFeePayment.dueDate).toLocaleDateString()
    };
  }, [currentFeePayment]);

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
          {currentFeePayment && (
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-2xl flex items-center gap-4 shadow-xl">
              <div className="p-3 bg-white/10 rounded-full relative">
                {feeStatus.validityStatus === 'Valid' ? <ShieldCheck className="w-8 h-8 text-emerald-400" /> :
                  feeStatus.validityStatus === 'Pending' ? <Clock className="w-8 h-8 text-amber-400" /> :
                    <AlertCircle className="w-8 h-8 text-rose-400" />}
              </div>
              <div>
                <p className="text-sm font-medium text-white/60 mb-1">Account Status</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold tracking-wide">{feeStatus.validityStatus}</span>
                  <div className={`w-2 h-2 rounded-full ${feeStatus.validityStatus === 'Valid' ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]' : feeStatus.validityStatus === 'Pending' ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]' : 'bg-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.8)]'}`}></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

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
                    { label: 'Total Fees', value: feeStatus.totalFees, subtitle: feeStatus.currentSemester, bg: 'bg-white', text: 'text-indigo-600', icon: DollarSign, isMoney: true },
                    { label: 'Total Paid', value: feeStatus.paidAmount, subtitle: `Last: ${feeStatus.lastPaymentDate}`, bg: 'bg-emerald-50/50', text: 'text-emerald-600', icon: CheckCircle, isMoney: true },
                    { label: 'Pending Dues', value: feeStatus.pendingAmount, subtitle: `Due by ${feeStatus.nextDueDate}`, bg: 'bg-rose-50/50', text: 'text-rose-600', icon: AlertCircle, isMoney: true },
                    { label: 'Current Term', value: feeStatus.currentSemester, subtitle: 'Academic Year 2026', bg: 'bg-slate-50/50', text: 'text-slate-800', icon: Calendar, isMoney: false }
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

                  {/* Payment Card */}
                  <div className="col-span-1 lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
                    <div className="p-8">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h2 className="text-2xl font-bold text-slate-900">Make a Payment</h2>
                          <p className="text-slate-500 mt-1">Clear your pending dues using our secure gateway.</p>
                        </div>
                        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center -rotate-6 shadow-sm border border-indigo-100">
                          <CreditCard className="w-8 h-8" />
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex items-center justify-between mb-8">
                        <div>
                          <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Outstanding</p>
                          <p className="text-4xl font-extrabold text-slate-900 tracking-tight">₹{feeStatus.pendingAmount.toLocaleString('en-IN')}</p>
                        </div>
                        {feeStatus.pendingAmount > 0 && (
                          <button className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 focus:ring-4 ring-indigo-100 hover:-translate-y-0.5">
                            Pay Now <ArrowRight className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>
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
                          <span className={`${feeStatus.validityStatus === 'Valid' ? 'text-emerald-400' : 'text-amber-400'} font-bold`}>{feeStatus.validityStatus}</span>
                        </div>
                        <div className="w-full bg-slate-700/50 rounded-full h-2">
                          <div className={`h-2 rounded-full ${feeStatus.validityStatus === 'Valid' ? 'bg-emerald-400 w-full' : 'bg-amber-400 w-1/2'}`}></div>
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
                            <button className="p-2 text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors inline-block" title="Download Official PDF Receipt">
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
    </div>
  );
};

export default FeeManagement;
