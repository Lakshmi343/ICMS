import React, { useState, useEffect } from 'react';
import {
    FileSpreadsheet, Plus, Save, Trash2, CheckCircle2,
    Circle, Clock, AlertCircle, ChevronRight, LayoutList,
    Layers, BookOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const CoursePlanManager = () => {
    const { token, user } = useAuth();
    const [plans, setPlans] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [activePlan, setActivePlan] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        fetchPlans();
        setSubjects(user?.subjects || []);
    }, [token]);

    const fetchPlans = async () => {
        try {
            setLoading(true);
            const res = await ApiService.get('/teacher/course-plan', token);
            setPlans(res.data || []);
        } catch (error) {
            console.error('Error fetching plans:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateNew = () => {
        setActivePlan({
            subject: '',
            title: '',
            department: user.department?._id || user.department,
            course: '',
            year: '',
            semester: '',
            planData: [{ week: 1, topic: '', objective: '', methodology: '', outcome: '', status: 'Planned' }]
        });
        setIsEditing(true);
    };

    const handleAddRow = () => {
        setActivePlan({
            ...activePlan,
            planData: [...activePlan.planData, {
                week: activePlan.planData.length + 1,
                topic: '', objective: '', methodology: '', outcome: '', status: 'Planned'
            }]
        });
    };

    const handleUpdateRow = (index, field, value) => {
        const newData = [...activePlan.planData];
        newData[index][field] = value;
        setActivePlan({ ...activePlan, planData: newData });
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            // Validation
            if (!activePlan.subject || !activePlan.title) {
                alert('Subject and title are required');
                return;
            }

            const selectedSubject = subjects.find(s => s._id === activePlan.subject);
            const payload = {
                ...activePlan,
                department: user.department?._id || user.department,
                course: selectedSubject?.course || activePlan.course,
                year: selectedSubject?.year || activePlan.year,
                semester: selectedSubject?.semester || activePlan.semester,
                id: activePlan._id
            };

            await ApiService.post('/teacher/course-plan', payload, token);
            alert('Progress saved!');
            setIsEditing(false);
            fetchPlans();
        } catch (error) {
            console.error('Save failed:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-slate-900">{isEditing ? 'Editing Course Plan' : 'Course Plans'}</h1>
                    <p className="text-slate-500">{isEditing ? 'Define topics and methodologies for each week' : 'Manage academic delivery schedules'}</p>
                </div>
                {!isEditing && (
                    <button
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all active:scale-95"
                    >
                        <Plus size={18} />
                        Create New Plan
                    </button>
                )}
            </div>

            {isEditing ? (
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden animate-slideUp">
                    {/* Header Editor */}
                    <div className="p-8 border-b border-slate-50 bg-slate-50/50 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">Subject</label>
                                <select
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                    value={activePlan.subject}
                                    onChange={(e) => setActivePlan({ ...activePlan, subject: e.target.value })}
                                >
                                    <option value="">Select Subject</option>
                                    {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1 block">Plan Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g., Spring 2024 Lesson Plan"
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                    value={activePlan.title}
                                    onChange={(e) => setActivePlan({ ...activePlan, title: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="flex flex-col justify-end gap-3">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="w-full py-3 bg-primary-600 text-white font-black rounded-2xl hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all disabled:opacity-50"
                            >
                                <Save size={18} className="inline mr-2" />
                                {saving ? 'Saving Progress...' : 'Save Course Plan'}
                            </button>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="w-full py-3 bg-white text-slate-500 font-bold rounded-2xl hover:bg-slate-50 border border-slate-200 transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>

                    {/* Table Editor */}
                    <div className="p-0 overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-900 text-white">
                                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest w-16">Week</th>
                                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest">Topic/Content</th>
                                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest">Objectives</th>
                                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest w-40">Methodology</th>
                                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest w-32">Status</th>
                                    <th className="px-6 py-4 text-[10px] uppercase font-black tracking-widest w-12"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {activePlan.planData.map((row, idx) => (
                                    <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 text-center font-black text-slate-400">{row.week}</td>
                                        <td className="px-4 py-4">
                                            <input
                                                className="w-full px-3 py-2 bg-transparent border-b border-transparent focus:border-primary-300 outline-none text-sm font-medium"
                                                value={row.topic}
                                                onChange={(e) => handleUpdateRow(idx, 'topic', e.target.value)}
                                                placeholder="Enter topic..."
                                            />
                                        </td>
                                        <td className="px-4 py-4">
                                            <input
                                                className="w-full px-3 py-2 bg-transparent border-b border-transparent focus:border-primary-300 outline-none text-sm"
                                                value={row.objective}
                                                onChange={(e) => handleUpdateRow(idx, 'objective', e.target.value)}
                                                placeholder="What will students learn?"
                                            />
                                        </td>
                                        <td className="px-4 py-4">
                                            <select
                                                className="w-full px-2 py-2 bg-slate-50 border border-slate-100 h-9 rounded-lg text-xs font-bold"
                                                value={row.methodology}
                                                onChange={(e) => handleUpdateRow(idx, 'methodology', e.target.value)}
                                            >
                                                <option value="">Select Method</option>
                                                <option value="Lecture">Lecture</option>
                                                <option value="Lab">Lab Session</option>
                                                <option value="Group Activity">Group Activity</option>
                                                <option value="Quiz">Interactive Quiz</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-4">
                                            <select
                                                className={`w-full px-2 py-2 h-9 rounded-lg text-[10px] font-black uppercase tracking-wider border-0 shadow-sm ${row.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' :
                                                        row.status === 'In Progress' ? 'bg-amber-50 text-amber-600' :
                                                            'bg-slate-100 text-slate-500'
                                                    }`}
                                                value={row.status}
                                                onChange={(e) => handleUpdateRow(idx, 'status', e.target.value)}
                                            >
                                                <option value="Planned">Planned</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </td>
                                        <td className="px-4">
                                            <button className="text-slate-200 hover:text-red-400 transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="p-8 bg-slate-50/50 flex justify-center">
                        <button
                            onClick={handleAddRow}
                            className="flex items-center gap-2 px-8 py-3 bg-white border-2 border-dashed border-slate-300 rounded-3xl text-slate-400 font-bold hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50/30 transition-all"
                        >
                            <Plus size={18} />
                            Append Next week
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        [1, 2, 3].map(i => <div key={i} className="h-64 bg-white rounded-[40px] animate-pulse border border-slate-100" />)
                    ) : plans.length > 0 ? (
                        plans.map(plan => (
                            <div key={plan._id} className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer"
                                onClick={() => { setActivePlan(plan); setIsEditing(true); }}>
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-4 bg-primary-50 text-primary-600 rounded-2xl group-hover:scale-110 transition-transform">
                                        <Layers size={24} />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">
                                        {plan.planData?.length || 0} Weeks
                                    </span>
                                </div>
                                <h3 className="text-xl font-black text-slate-900 group-hover:text-primary-600 transition-colors">{plan.title}</h3>
                                <div className="mt-2 flex items-center gap-2">
                                    <BookOpen size={14} className="text-primary-500" />
                                    <span className="text-xs font-bold text-slate-400">{plan.subject?.name}</span>
                                </div>

                                <div className="mt-8 space-y-3">
                                    {plan.planData?.slice(0, 3).map((item, i) => (
                                        <div key={i} className="flex items-center gap-3 text-sm">
                                            {item.status === 'Completed' ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-slate-200" />}
                                            <span className={`line-clamp-1 ${item.status === 'Completed' ? 'text-slate-400 line-through' : 'text-slate-600'}`}>
                                                {item.topic || 'Untitled Topic'}
                                            </span>
                                        </div>
                                    ))}
                                    {plan.planData?.length > 3 && (
                                        <p className="text-[10px] font-black text-primary-500 uppercase mt-4">+{plan.planData.length - 3} more weeks</p>
                                    )}
                                </div>

                                <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Clock size={12} className="text-slate-300" />
                                        <span className="text-[10px] font-bold text-slate-400">{new Date(plan.updatedAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="text-primary-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <ChevronRight size={20} />
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-32 bg-white rounded-[50px] border-2 border-dashed border-slate-100 text-center">
                            <FileSpreadsheet size={64} className="mx-auto text-slate-100 mb-6" />
                            <h3 className="text-xl font-black text-slate-800">Academic Blueprint</h3>
                            <p className="text-slate-400 max-w-sm mx-auto mt-2 font-medium">Map out your entire semester's content and delivery method to stay organized.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CoursePlanManager;
