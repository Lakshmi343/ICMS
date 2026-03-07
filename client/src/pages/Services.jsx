import React from 'react';
import { Server, Settings, Shield, Zap, Megaphone, Monitor } from 'lucide-react';

const Services = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Our Services</h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Comprehensive solutions tailored for modern education management.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[
                        { icon: <Monitor className="text-primary-600" size={32} />, title: "Student Portal", desc: "End-to-end management for student profiles, courses, and attendance." },
                        { icon: <Shield className="text-primary-600" size={32} />, title: "Security First", desc: "Advanced data encryption and secure role-based access control." },
                        { icon: <Zap className="text-primary-600" size={32} />, title: "Performance Benchmarking", desc: "Real-time tracking of academic performance and administrative targets." },
                        { icon: <Settings className="text-primary-600" size={32} />, title: "Customizable System", desc: "Flexible architecture suited for various academic workflows and structures." },
                        { icon: <Server className="text-primary-600" size={32} />, title: "Cloud Integration", desc: "Reliable cloud storage for effortless data access and recovery." },
                        { icon: <Megaphone className="text-primary-600" size={32} />, title: "Automated Notifications", desc: "Smart alerts for fees, exams, events, and important announcements." }
                    ].map((service, i) => (
                        <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:-translate-y-1 transition-all duration-300">
                            <div className="mb-4">{service.icon}</div>
                            <h3 className="text-xl font-bold text-slate-800 mb-3">{service.title}</h3>
                            <p className="text-slate-600">{service.desc}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-20 bg-primary-700 rounded-3xl p-12 text-center text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2"></div>
                    <h2 className="text-3xl font-extrabold mb-4 relative z-10">Ready to Upgrade your Institution?</h2>
                    <p className="text-primary-100 text-lg mb-8 max-w-xl mx-auto relative z-10">Experience the difference with ICMS and simplify academic management.</p>
                    <button className="bg-white text-primary-700 font-bold px-8 py-3 rounded-lg hover:bg-primary-50 transition-colors relative z-10">
                        Get Started Today
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Services;
