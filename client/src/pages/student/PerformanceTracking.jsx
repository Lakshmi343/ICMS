import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, BarChart3, Calendar, Clock, AlertCircle, CheckCircle, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const PerformanceTracking = () => {
  const { user, token } = useAuth();
  const [exams, setExams] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (user?.department?._id || user?.department) params.append('department', user.department._id || user.department);
      if (user?.year) params.append('year', user.year);
      if (user?.semester) params.append('semester', user.semester.toString().replace('Semester ', ''));
      if (user?.course?._id || user?.course) params.append('course', user.course._id || user.course);

      const filterObj = Object.fromEntries(params.entries());

      const [examsRes, feesRes] = await Promise.all([
        ApiService.get(`/exams/student/exams?${params.toString()}`, token).catch(() => ({ data: [] })),
        ApiService.getMyFees(token, filterObj).catch(() => ({ feePayments: [] })),
      ]);

      setExams(examsRes.data || []);
      setFees(feesRes.feePayments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Derived
  const now = new Date();
  const upcomingExams = exams.filter(e => new Date(e.examDate) > now).sort((a, b) => new Date(a.examDate) - new Date(b.examDate));
  const pastExams = exams.filter(e => new Date(e.examDate) <= now);

  const totalFees = fees.reduce((sum, f) => sum + (f.totalAmount || 0), 0);
  const paidFees = fees.reduce((sum, f) => sum + (f.paidAmount || 0), 0);
  const pendingFees = fees.filter(f => f.paymentStatus === 'unpaid' || f.paymentStatus === 'overdue' || f.paymentStatus === 'partial');

  const feePaymentPercent = totalFees > 0 ? Math.round((paidFees / totalFees) * 100) : 0;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'exams', label: 'Exam Performance', icon: TrendingUp },
    { id: 'fees', label: 'Fee Overview', icon: CheckCircle },
  ];

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="w-14 h-14 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium">Loading performance data...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-900 via-cyan-900 to-slate-900 p-10 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl -translate-x-1/4 translate-y-1/4"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/10 rounded-xl">
                <TrendingUp className="w-6 h-6 text-cyan-300" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">Performance Tracking</h1>
            </div>
            <p className="text-blue-200/80 text-lg font-medium max-w-xl">
              Track your exam schedule, fee status, and overall academic performance at a glance.
            </p>
            <div className="mt-4 text-sm text-blue-300 font-semibold">
              {user?.department?.name} • Year {user?.year} • {user?.course?.name}
            </div>
          </div>
          <div className="flex gap-4 items-start shrink-0 flex-wrap">
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-5 text-center">
              <div className="text-3xl font-black">{upcomingExams.length}</div>
              <div className="text-blue-300 text-sm mt-1 font-medium">Upcoming Exams</div>
            </div>
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-5 text-center">
              <div className={`text-3xl font-black ${pendingFees.length > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>{pendingFees.length === 0 ? '✓' : pendingFees.length}</div>
              <div className="text-blue-300 text-sm mt-1 font-medium">{pendingFees.length === 0 ? 'Fees Clear' : 'Dues Pending'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl space-x-1 overflow-x-auto border border-slate-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-300 whitespace-nowrap flex-1 justify-center ${activeTab === tab.id ? 'bg-white text-blue-600 shadow-md' : 'text-slate-500 hover:text-slate-800'
              }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Total Exams', value: exams.length, sub: `${upcomingExams.length} upcoming`, color: 'blue', icon: Calendar },
              { label: 'Past Exams', value: pastExams.length, sub: 'Completed', color: 'indigo', icon: BarChart3 },
              { label: 'Fee Clearance', value: `${feePaymentPercent}%`, sub: `₹${paidFees.toLocaleString('en-IN')} paid`, color: feePaymentPercent === 100 ? 'emerald' : 'amber', icon: CheckCircle },
              { label: 'Pending Dues', value: pendingFees.length, sub: pendingFees.length === 0 ? 'All clear!' : 'Require payment', color: pendingFees.length === 0 ? 'emerald' : 'rose', icon: AlertCircle },
            ].map((card, i) => (
              <div key={i} className={`bg-white rounded-3xl p-7 border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group`}>
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  <card.icon className="w-24 h-24" />
                </div>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${card.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                    card.color === 'indigo' ? 'bg-indigo-50 text-indigo-600' :
                      card.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                        card.color === 'amber' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                  }`}>
                  <card.icon className="w-6 h-6" />
                </div>
                <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">{card.label}</p>
                <p className={`text-4xl font-extrabold ${card.color === 'blue' ? 'text-blue-600' :
                    card.color === 'indigo' ? 'text-indigo-600' :
                      card.color === 'emerald' ? 'text-emerald-600' :
                        card.color === 'amber' ? 'text-amber-600' : 'text-rose-600'
                  }`}>{card.value}</p>
                <p className="text-slate-500 text-sm font-medium mt-2">{card.sub}</p>
              </div>
            ))}
          </div>

          {/* Fee Progress Bar */}
          {totalFees > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Fee Payment Progress</h3>
                  <p className="text-slate-500 mt-1">Track your fee clearance this academic year</p>
                </div>
                <div className={`text-2xl font-black ${feePaymentPercent === 100 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {feePaymentPercent}%
                </div>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${feePaymentPercent === 100 ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' : 'bg-gradient-to-r from-amber-400 to-amber-600'}`}
                  style={{ width: `${feePaymentPercent}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center bg-slate-50 rounded-2xl p-4">
                  <div className="text-xl font-bold text-slate-900">₹{totalFees.toLocaleString('en-IN')}</div>
                  <div className="text-sm text-slate-500 mt-1">Total Fees</div>
                </div>
                <div className="text-center bg-emerald-50 rounded-2xl p-4">
                  <div className="text-xl font-bold text-emerald-700">₹{paidFees.toLocaleString('en-IN')}</div>
                  <div className="text-sm text-emerald-600 mt-1">Paid</div>
                </div>
                <div className="text-center bg-rose-50 rounded-2xl p-4">
                  <div className="text-xl font-bold text-rose-700">₹{(totalFees - paidFees).toLocaleString('en-IN')}</div>
                  <div className="text-sm text-rose-600 mt-1">Pending</div>
                </div>
              </div>
            </div>
          )}

          {/* Upcoming Exams Quick View */}
          {upcomingExams.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-100">
                <h3 className="text-xl font-bold text-slate-900">Upcoming Exam Schedule</h3>
                <p className="text-slate-500 mt-1">Be prepared for your next assessments</p>
              </div>
              <div className="divide-y divide-slate-100">
                {upcomingExams.slice(0, 4).map((exam, i) => {
                  const daysLeft = Math.ceil((new Date(exam.examDate) - now) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={exam._id || i} className="p-6 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 ${daysLeft <= 3 ? 'bg-rose-100 text-rose-700' : daysLeft <= 7 ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                          {daysLeft === 0 ? '!' : daysLeft}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{exam.title}</h4>
                          {exam.subject && <p className="text-sm text-slate-500 mt-0.5">{exam.subject?.name}</p>}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-slate-800">{new Date(exam.examDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                        <p className="text-sm text-slate-500 mt-0.5">{exam.startTime || ''}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* EXAMS TAB */}
      {activeTab === 'exams' && (
        <div className="space-y-6">
          {exams.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-700 mb-2">No Exams Found</h3>
              <p className="text-slate-500">Exam records for your profile will appear here once scheduled by faculty.</p>
            </div>
          ) : (
            <>
              {upcomingExams.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span> Upcoming Exams
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {upcomingExams.map((exam, i) => {
                      const daysLeft = Math.ceil((new Date(exam.examDate) - now) / (1000 * 60 * 60 * 24));
                      const urgency = daysLeft <= 3 ? 'rose' : daysLeft <= 7 ? 'amber' : 'emerald';
                      return (
                        <div key={exam._id || i} className={`bg-white rounded-3xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden ${urgency === 'rose' ? 'border-rose-200' : urgency === 'amber' ? 'border-amber-200' : 'border-slate-200'}`}>
                          <div className={`h-1.5 ${urgency === 'rose' ? 'bg-rose-500' : urgency === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                          <div className="p-7">
                            <div className="flex justify-between mb-5">
                              <h4 className="font-extrabold text-slate-900 text-lg">{exam.title}</h4>
                              <span className={`shrink-0 ml-3 text-sm font-bold px-3 py-1.5 rounded-xl ${urgency === 'rose' ? 'bg-rose-100 text-rose-700' : urgency === 'amber' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                {daysLeft === 0 ? 'Today!' : `${daysLeft}d left`}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="bg-slate-50 p-3 rounded-xl"><p className="text-xs text-slate-400 font-bold uppercase">Date</p><p className="font-bold text-slate-800 mt-1">{new Date(exam.examDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</p></div>
                              <div className="bg-slate-50 p-3 rounded-xl"><p className="text-xs text-slate-400 font-bold uppercase">Time</p><p className="font-bold text-slate-800 mt-1">{exam.startTime || '—'}</p></div>
                              {exam.venue && <div className="bg-slate-50 p-3 rounded-xl col-span-2"><p className="text-xs text-slate-400 font-bold uppercase">Venue</p><p className="font-bold text-slate-800 mt-1">{exam.venue}</p></div>}
                              {exam.totalMarks && <div className="bg-slate-50 p-3 rounded-xl"><p className="text-xs text-slate-400 font-bold uppercase">Max Marks</p><p className="font-bold text-slate-800 mt-1">{exam.totalMarks}</p></div>}
                              {exam.duration && <div className="bg-slate-50 p-3 rounded-xl"><p className="text-xs text-slate-400 font-bold uppercase">Duration</p><p className="font-bold text-slate-800 mt-1">{exam.duration} min</p></div>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {pastExams.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-slate-400 inline-block"></span> Past Exams
                  </h3>
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="divide-y divide-slate-100">
                      {pastExams.map((exam, i) => (
                        <div key={exam._id || i} className="p-5 flex justify-between items-center gap-4 hover:bg-slate-50 transition-colors">
                          <div>
                            <h4 className="font-bold text-slate-800">{exam.title}</h4>
                            {exam.subject && <p className="text-sm text-slate-500 mt-0.5">{exam.subject?.name}</p>}
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-bold text-slate-600">{new Date(exam.examDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* FEES TAB */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          {fees.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <CheckCircle className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-700 mb-2">No Fee Records</h3>
              <p className="text-slate-500">Fee structures assigned to you by the admin will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {fees.filter(f => f.feeStructure).map((fee, i) => {
                const pct = fee.totalAmount > 0 ? Math.round((fee.paidAmount / fee.totalAmount) * 100) : 100;
                const isOverdue = fee.paymentStatus === 'overdue';
                const isPaid = fee.paymentStatus === 'paid';
                return (
                  <div key={fee._id || i} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-all">
                    <div className={`h-1.5 ${isPaid ? 'bg-emerald-500' : isOverdue ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                    <div className="p-8">
                      <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{fee.feeStructure?.name}</h3>
                          <p className="text-slate-500 mt-1">Semester {fee.feeStructure?.semester} • {fee.academicYear}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`px-4 py-2 rounded-xl text-sm font-bold capitalize ${isPaid ? 'bg-emerald-100 text-emerald-700' : isOverdue ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                            {fee.paymentStatus}
                          </span>
                        </div>
                      </div>
                      <div className="mb-5">
                        <div className="flex justify-between text-sm font-semibold text-slate-600 mb-2">
                          <span>Payment Progress</span><span>{pct}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${isPaid ? 'bg-emerald-500' : isOverdue ? 'bg-rose-500' : 'bg-amber-500'}`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center bg-slate-50 rounded-2xl p-4">
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Total</p>
                          <p className="font-black text-slate-900 text-xl">₹{fee.totalAmount?.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="text-center bg-emerald-50 rounded-2xl p-4">
                          <p className="text-xs text-emerald-500 font-bold uppercase tracking-wider mb-1">Paid</p>
                          <p className="font-black text-emerald-700 text-xl">₹{fee.paidAmount?.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="text-center bg-rose-50 rounded-2xl p-4">
                          <p className="text-xs text-rose-500 font-bold uppercase tracking-wider mb-1">Balance</p>
                          <p className="font-black text-rose-700 text-xl">₹{fee.balanceAmount?.toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                      {fee.dueDate && (
                        <p className="mt-4 text-sm text-slate-500 text-center font-medium">
                          Due by: <span className={`font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-700'}`}>{new Date(fee.dueDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PerformanceTracking;
