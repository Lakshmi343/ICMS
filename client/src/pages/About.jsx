import React from 'react';
import { GraduationCap, Award, BookOpen, Users, Clock, Globe } from 'lucide-react';

const About = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-extrabold text-slate-900 mb-4">About ICMS</h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Your Trusted Partner in Academic Excellence and Digital Transformation for Educational Institutions.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
                    <div className="space-y-6">
                        <h2 className="text-3xl font-bold text-slate-800">Our Vision</h2>
                        <p className="text-slate-600 leading-relaxed text-lg">
                            We aim to revolutionize college management through a seamless, integrated digital ecosystem that connects students, faculty, and administrators with the power of technology.
                        </p>
                        <div className="space-y-4 pt-4">
                            {[
                                { icon: <Award className="text-primary-600" />, text: "Excellence in digital infrastructure" },
                                { icon: <Clock className="text-primary-600" />, text: "Efficiency in administrative workflows" },
                                { icon: <Globe className="text-primary-600" />, text: "Global standards in data security" }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center space-x-3">
                                    {item.icon}
                                    <span className="text-slate-700 font-medium">{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="relative">
                        <img
                            src="https://images.unsplash.com/photo-1541339907198-e08756ebafe3?q=80&w=1000&auto=format&fit=crop"
                            alt="College Building"
                            className="rounded-2xl shadow-xl w-full h-[350px] object-cover"
                        />
                        <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-xl shadow-lg border border-slate-100 hidden sm:block">
                            <span className="text-4xl font-bold text-primary-700">10+</span>
                            <p className="text-slate-500 font-medium uppercase text-xs tracking-wider">Years of Excellence</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {[
                        { icon: <GraduationCap size={32} />, title: "Student-Centric", desc: "Focusing on tools that enhance student engagement and success." },
                        { icon: <Users size={32} />, title: "Collaborative Admin", desc: "Empowering administrators with centralized control and deep insights." },
                        { icon: <BookOpen size={32} />, title: "Knowledge Hub", desc: "Integrating digital libraries and resources for all departments." }
                    ].map((feature, i) => (
                        <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                            <div className="text-primary-600 mb-4">{feature.icon}</div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">{feature.title}</h3>
                            <p className="text-slate-600">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default About;
