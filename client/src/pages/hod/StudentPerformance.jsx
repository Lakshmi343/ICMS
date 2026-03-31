import React, { useState, useEffect, useMemo } from 'react';
import {
    TrendingUp, Activity, Users, ShieldAlert, AlertTriangle,
    BarChart3, RefreshCw, Loader2, Award, ArrowUpRight, ChevronDown, Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
const COLORS = {
    excellent: '#10b981', // emerald-500
    good: '#3b82f6',      // blue-500
    average: '#f59e0b',   // amber-500
    atRisk: '#ef4444',    // rose-500
    attendance: '#6366f1',// indigo-500
    marks: '#8b5cf6'      // purple-500
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-4 rounded-2xl shadow-xl border border-slate-100">
                <p className="font-bold text-slate-800 mb-2">{label}</p>
                {payload.map((entry, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm font-medium">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-slate-500">{entry.name}:</span>
                        <span className="text-slate-900 font-bold">{entry.value}%</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

/* ─── Main Component ──────────────────────────────────────────────────────── */
const StudentPerformance = () => {
    const { token, user } = useAuth();
    const [data, setData] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ courseId: '', year: '' });

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const deptId = user?.department?._id || user?.department;
                const res = await ApiService.getCourses(token, { department: deptId });
                setCourses(res.data || []);
            } catch (e) { console.error(e); }
        };
        fetchCourses();
    }, [token, user]);

    useEffect(() => {
        fetchData();
    }, [filters, token]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await ApiService.getHODAcademicProgress(token, filters);
            setData(res.data || []);
        } catch (error) {
            console.error('Error fetching performance data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Calculate aggregated metrics
    const { metrics, chartData, distribution } = useMemo(() => {
        if (!data || data.length === 0) {
            return {
                metrics: { avgMarks: 0, avgAtt: 0, passPct: 0, atRisk: 0 },
                chartData: [],
                distribution: []
            };
        }

        let totalMarks = 0;
        let totalAtt = 0;
        let passCount = 0;
        let atRiskCount = 0;

        let excellent = 0; // >= 80%
        let good = 0;      // 60-79%
        let average = 0;   // 40-59%
        let fail = 0;      // < 40%

        const courseAgg = {};

        data.forEach(student => {
            const mPct = student.marks.percentage || 0;
            const aPct = student.attendance.percentage || 0;

            totalMarks += mPct;
            totalAtt += aPct;

            if (mPct >= 40) passCount++;
            if (mPct < 40 || aPct < 75) atRiskCount++;

            if (mPct >= 80) excellent++;
            else if (mPct >= 60) good++;
            else if (mPct >= 40) average++;
            else fail++;

            const cName = student.course?.name || 'Unknown';
            if (!courseAgg[cName]) {
                courseAgg[cName] = { name: cName, marksSum: 0, attSum: 0, count: 0 };
            }
            courseAgg[cName].marksSum += mPct;
            courseAgg[cName].attSum += aPct;
            courseAgg[cName].count++;
        });

        const num = data.length;
        
        // Final metrics
        const avgMarks = (totalMarks / num).toFixed(1);
        const avgAtt = (totalAtt / num).toFixed(1);
        const passPct = ((passCount / num) * 100).toFixed(1);

        // Prepare chart data grouping by course
        const arrangedChart = Object.values(courseAgg).map(c => ({
            name: c.name.length > 15 ? c.name.substring(0, 15) + '...' : c.name,
            'Avg Marks': parseFloat((c.marksSum / c.count).toFixed(1)),
            'Avg Attendance': parseFloat((c.attSum / c.count).toFixed(1)),
            Count: c.count
        }));

        const dist = [
            { name: 'Excellent (80%+)', value: excellent, fill: COLORS.excellent },
            { name: 'Good (60-79%)', value: good, fill: COLORS.good },
            { name: 'Average (40-59%)', value: average, fill: COLORS.average },
            { name: 'At Risk (<40%)', value: fail, fill: COLORS.atRisk }
        ].filter(d => d.value > 0);

        return {
            metrics: { avgMarks, avgAtt, passPct, atRisk: atRiskCount },
            chartData: arrangedChart,
            distribution: dist
        };

    }, [data]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2.5 bg-purple-600 text-white rounded-2xl shadow-lg shadow-purple-200">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        Performance Analytics
                    </h1>
                    <p className="text-slate-500 mt-1.5 font-medium">Departmental insights and academic health metrics</p>
                </div>
                <button
                    onClick={fetchData}
                    disabled={loading}
                    className="flex items-center gap-2 bg-white border border-slate-200 hover:border-purple-300 hover:bg-purple-50 text-slate-600 hover:text-purple-600 px-5 py-2.5 rounded-xl transition-all shadow-sm font-bold text-sm"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
                </button>
            </div>

            {/* Universal Filters */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-4">
                <div className="flex items-center gap-2 text-slate-400 font-bold text-sm uppercase tracking-widest px-2">
                    <Filter className="w-4 h-4" /> Filters
                </div>
                <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
                <div className="flex-1 w-full relative">
                    <select
                        value={filters.courseId}
                        onChange={e => setFilters({ ...filters, courseId: e.target.value })}
                        className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 appearance-none text-slate-700 font-medium text-sm"
                    >
                        <option value="">All Courses</option>
                        {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
                <div className="flex-1 w-full relative">
                    <select
                        value={filters.year}
                        onChange={e => setFilters({ ...filters, year: e.target.value })}
                        className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 appearance-none text-slate-700 font-medium text-sm"
                    >
                        <option value="">All Academic Years</option>
                        {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
            </div>

            {loading ? (
                <div className="py-24 flex flex-col items-center justify-center gap-4">
                    <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
                    <p className="text-slate-500 font-bold">Analyzing performance datasets...</p>
                </div>
            ) : data.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-300">
                    <div className="w-16 h-16 bg-slate-50 flex items-center justify-center rounded-2xl mb-4">
                        <BarChart3 className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-xl font-black text-slate-800">No Data Available</p>
                    <p className="text-slate-500 font-medium mt-1 text-sm">No student records found matching the current filters.</p>
                </div>
            ) : (
                <>
                    {/* Top KPIs */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute -right-4 -top-4 w-20 h-20 bg-emerald-50 rounded-full group-hover:scale-150 transition-transform duration-500" />
                            <div className="relative z-10">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Pass Ratio</p>
                                <div className="flex items-end gap-2">
                                    <div className="text-4xl font-black text-emerald-600">{metrics.passPct}%</div>
                                </div>
                                <p className="text-xs text-slate-500 font-medium mt-2">Overall department pass rate</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute -right-4 -top-4 w-20 h-20 bg-purple-50 rounded-full group-hover:scale-150 transition-transform duration-500" />
                            <div className="relative z-10">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Avg Marks</p>
                                <div className="text-4xl font-black text-purple-600">{metrics.avgMarks}%</div>
                                <p className="text-xs text-slate-500 font-medium mt-2">Mean internal assessment score</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute -right-4 -top-4 w-20 h-20 bg-indigo-50 rounded-full group-hover:scale-150 transition-transform duration-500" />
                            <div className="relative z-10">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Avg Attendance</p>
                                <div className="text-4xl font-black text-indigo-600">{metrics.avgAtt}%</div>
                                <p className="text-xs text-slate-500 font-medium mt-2">Mean physical presence rate</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-rose-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute -right-4 -top-4 w-20 h-20 bg-rose-50 rounded-full group-hover:scale-150 transition-transform duration-500" />
                            <div className="relative z-10">
                                <p className="text-xs font-black text-rose-400 uppercase tracking-widest mb-1">Critical Tier</p>
                                <div className="flex items-end gap-2">
                                    <div className="text-4xl font-black text-rose-600">{metrics.atRisk}</div>
                                    <p className="text-[10px] font-bold text-rose-500 mb-1 px-1.5 py-0.5 bg-rose-100 rounded">Students</p>
                                </div>
                                <p className="text-xs text-rose-500 font-medium mt-2">At-risk for failure/detention</p>
                            </div>
                        </div>
                    </div>

                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Course Comparison Bar Chart */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm lg:col-span-2">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-lg font-black text-slate-900">Course Matrix Comparison</h3>
                                    <p className="text-xs font-bold text-slate-400 mt-1">Attendance vs Marks Average by Course</p>
                                </div>
                            </div>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={6}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis 
                                            dataKey="name" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }} 
                                            dy={10}
                                        />
                                        <YAxis 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{ fontSize: 11, fontWeight: 700, fill: '#94a3b8' }}
                                        />
                                        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                                        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: 700 }} />
                                        <Bar dataKey="Avg Marks" fill={COLORS.marks} radius={[4, 4, 0, 0]} maxBarSize={40} />
                                        <Bar dataKey="Avg Attendance" fill={COLORS.attendance} radius={[4, 4, 0, 0]} maxBarSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Grade Distribution Pie Chart */}
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col">
                            <div>
                                <h3 className="text-lg font-black text-slate-900">Grade Tier Distribution</h3>
                                <p className="text-xs font-bold text-slate-400 mt-1">Student spread across performance bands</p>
                            </div>
                            <div className="flex-1 min-h-[250px] relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                                        <Pie
                                            data={distribution}
                                            innerRadius={60}
                                            outerRadius={90}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {distribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.fill} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                            itemStyle={{ fontWeight: 'bold' }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-4">
                                    <div className="text-3xl font-black text-slate-800">{data.length}</div>
                                    <div className="text-[9px] uppercase tracking-widest font-black text-slate-400 mt-0.5">Total</div>
                                </div>
                            </div>
                            
                            <div className="mt-4 grid grid-cols-2 gap-2">
                                {distribution.map((d, i) => (
                                    <div key={i} className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.fill }} />
                                        <span className="truncate">{d.name} <span className="opacity-60 text-[10px]">({d.value})</span></span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                    
                    {/* Insights Footer */}
                    <div className="bg-gradient-to-r from-slate-900 to-indigo-900 rounded-3xl p-6 text-white flex items-center gap-6 shadow-xl relative overflow-hidden">
                        <div className="relative z-10 w-16 h-16 bg-white/10 shrink-0 rounded-2xl flex items-center justify-center backdrop-blur-md">
                            <Activity className="w-8 h-8 text-indigo-300" />
                        </div>
                        <div className="relative z-10 font-medium">
                            {metrics.passPct >= 80 ? (
                                <p className="text-lg leading-snug">The department is trending extremely well with a <strong className="text-emerald-400">{metrics.passPct}% pass rate</strong>. Academic rigor is being met across the current dataset.</p>
                            ) : metrics.passPct >= 60 ? (
                                <p className="text-lg leading-snug">The department shows a median <strong className="text-amber-400">{metrics.passPct}% pass rate</strong>. Focus is required on the {metrics.atRisk} at-risk students to improve overall averages.</p>
                            ) : (
                                <p className="text-lg leading-snug">Critical Academic Status. <strong className="text-rose-400">{metrics.passPct}% pass rate</strong>. Immediate remediation and interventions recommended for the {metrics.atRisk} struggling students.</p>
                            )}
                        </div>
                        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
                    </div>

                </>
            )}
        </div>
    );
};

export default StudentPerformance;
