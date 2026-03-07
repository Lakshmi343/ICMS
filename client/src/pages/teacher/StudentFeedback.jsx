import React, { useState, useEffect } from 'react';
import {
    MessageSquare, Star, User, Calendar,
    Filter, Search, ArrowRight, TrendingUp,
    Shield, Flag, ThumbsUp, MessageCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const StudentFeedback = () => {
    const { token, user } = useAuth();
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        avgRating: 0,
        totalResponses: 0,
        sentiment: 'Positive'
    });

    useEffect(() => {
        fetchFeedback();
    }, [token]);

    const fetchFeedback = async () => {
        try {
            setLoading(true);
            const res = await ApiService.get('/teacher/feedback', token);
            const data = res.data || [];
            setFeedbacks(data);

            if (data.length > 0) {
                const total = data.reduce((acc, f) => acc + f.rating, 0);
                setStats({
                    avgRating: (total / data.length).toFixed(1),
                    totalResponses: data.length,
                    sentiment: (total / data.length) >= 4 ? 'Excellent' : (total / data.length) >= 3 ? 'Good' : 'Needs Improvement'
                });
            }
        } catch (error) {
            console.error('Error fetching feedback:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (rating) => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={14}
                        fill={star <= rating ? "#F59E0B" : "none"}
                        className={star <= rating ? "text-amber-500" : "text-slate-200"}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6 animate-fadeIn">
            <div>
                <h1 className="text-2xl font-black text-slate-900">Student Feedback</h1>
                <p className="text-slate-500">Review anonymous and visible feedback from your students</p>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Average Rating</p>
                        <h3 className="text-3xl font-black text-slate-900">{stats.avgRating}/5.0</h3>
                    </div>
                    <div className="p-4 bg-amber-50 text-amber-500 rounded-2xl">
                        <Star size={24} fill="currentColor" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total Responses</p>
                        <h3 className="text-3xl font-black text-slate-900">{stats.totalResponses}</h3>
                    </div>
                    <div className="p-4 bg-primary-50 text-primary-500 rounded-2xl">
                        <MessageCircle size={24} fill="currentColor" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Sentiment</p>
                        <h3 className="text-3xl font-black text-slate-900">{stats.sentiment}</h3>
                    </div>
                    <div className="p-4 bg-emerald-50 text-emerald-500 rounded-2xl">
                        <ThumbsUp size={24} fill="currentColor" />
                    </div>
                </div>
            </div>

            {/* Feedback List */}
            <div className="space-y-4">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-lg font-black text-slate-900">Recent Feedbacks</h2>
                    <div className="flex gap-2">
                        <button className="p-2 bg-white border border-slate-100 rounded-xl text-slate-400 hover:text-slate-600">
                            <Filter size={18} />
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-3xl animate-pulse border border-slate-100" />)}
                    </div>
                ) : feedbacks.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {feedbacks.map((feedback) => (
                            <div key={feedback._id} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <MessageSquare size={64} />
                                </div>
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${feedback.status === 'Anonymous' ? 'bg-slate-100 text-slate-400' : 'bg-primary-50 text-primary-600'
                                            }`}>
                                            {feedback.status === 'Anonymous' ? <Shield size={20} /> : feedback.student?.name?.[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900">{feedback.status === 'Anonymous' ? 'Anonymous Student' : feedback.student?.name}</h4>
                                            <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mt-0.5">{feedback.subject?.name || 'Subject'}</p>
                                        </div>
                                    </div>
                                    {renderStars(feedback.rating)}
                                </div>
                                <p className="text-slate-600 text-sm italic leading-relaxed">"{feedback.comments || 'No comments provided.'}"</p>
                                <div className="mt-6 flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={12} />
                                        {new Date(feedback.createdAt).toLocaleDateString()}
                                    </div>
                                    <div className="flex gap-2">
                                        <span className="px-2 py-0.5 bg-slate-50 rounded-lg">{feedback.feedbackType}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-24 bg-white rounded-[40px] border border-slate-100 shadow-sm">
                        <MessageSquare size={64} className="mx-auto text-slate-100 mb-6" />
                        <h3 className="text-xl font-black text-slate-800">Silence is Golden?</h3>
                        <p className="text-slate-400 max-w-sm mx-auto mt-2 font-medium">You haven't received any feedback yet. Encourage your students to share their thoughts!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentFeedback;
