import React from 'react';
import { ArrowRight, BookCheck, ClipboardList, CreditCard, GraduationCap, MapPin } from 'lucide-react';

const Admission = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {/* Hero Section */}
                <div className="relative rounded-3xl bg-slate-900 p-12 lg:p-20 overflow-hidden mb-16">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-500 rounded-full blur-[120px] opacity-20 -translate-y-1/2 translate-x-1/2"></div>
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <span className="text-primary-400 font-bold tracking-widest uppercase text-sm mb-4">Admissions Open 2026-27</span>
                        <h1 className="text-4xl lg:text-5xl font-extrabold text-white mb-6">Build Your Future with ICMS</h1>
                        <p className="text-slate-400 text-lg max-w-2xl mb-10 leading-relaxed">
                            Join a community of scholars, innovators, and leaders. Our admission process is designed to find potential and nurture it into excellence.
                        </p>
                        <button className="btn-primary px-8 py-4 text-lg">Apply Online Now</button>
                    </div>
                </div>

                {/* Admission Steps */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                    {[
                        { icon: <ClipboardList />, title: "Online Application", desc: "Fill out the comprehensive application form on our portal." },
                        { icon: <BookCheck />, title: "Document Verification", desc: "Submit and verify your academic transcripts and identity." },
                        { icon: <CreditCard />, title: "Fee Payment", desc: "Securely pay the admission and semester fees online." }
                    ].map((step, i) => (
                        <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
                            <div className="bg-primary-50 text-primary-600 p-4 rounded-full mb-6 italic">{step.icon}</div>
                            <h3 className="text-xl font-bold text-slate-800 mb-3">{step.title}</h3>
                            <p className="text-slate-600">{step.desc}</p>
                        </div>
                    ))}
                </div>

                {/* FAQ / Info */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-3xl font-extrabold text-slate-900 mb-6">Frequently Asked Questions</h2>
                        <div className="space-y-4">
                            {[
                                "What are the eligibility criteria?",
                                "What documents are required?",
                                "When is the last date to apply?",
                                "Is there any entrance exam?"
                            ].map((q, i) => (
                                <div key={i} className="p-5 border border-slate-200 rounded-xl bg-white flex justify-between items-center group cursor-pointer hover:border-primary-300 transition-colors">
                                    <span className="font-semibold text-slate-700">{q}</span>
                                    <ArrowRight size={18} className="text-slate-400 group-hover:text-primary-600 transition-colors" />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white p-10 rounded-2xl border border-slate-100 shadow-sm space-y-8">
                        <div className="flex items-start space-x-6">
                            <div className="text-primary-600"><GraduationCap size={32} /></div>
                            <div>
                                <h4 className="text-xl font-bold text-slate-800 mb-1">Scholarships Available</h4>
                                <p className="text-slate-600 leading-relaxed">We offer merit-based and need-based scholarships to deserving candidates.</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-6">
                            <div className="text-primary-600"><MapPin size={32} /></div>
                            <div>
                                <h4 className="text-xl font-bold text-slate-800 mb-1">Campus Tours</h4>
                                <p className="text-slate-600 leading-relaxed">Schedule a visit to see our state-of-the-art facilities firsthand.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Admission;
