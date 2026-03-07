import React from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Contact Us</h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Have questions? Reach out to us, and we'll be happy to assist you in any way we can.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6">Send us a message</h2>
                        <form className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">First Name</label>
                                    <input type="text" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" placeholder="John" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-semibold text-slate-700">Last Name</label>
                                    <input type="text" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" placeholder="Doe" />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-slate-700">Email Address</label>
                                <input type="email" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" placeholder="john@example.com" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-slate-700">Subject</label>
                                <input type="text" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" placeholder="Inquiry about..." />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-semibold text-slate-700">Message</label>
                                <textarea rows="4" className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" placeholder="Write your message here..."></textarea>
                            </div>
                            <button className="btn-primary w-full flex items-center justify-center space-x-2 py-3 rounded-lg">
                                <span>Send Message</span>
                                <Send size={18} />
                            </button>
                        </form>
                    </div>

                    <div className="space-y-8">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                            <h2 className="text-2xl font-bold text-slate-800 mb-6">Contact Information</h2>
                            <div className="space-y-6">
                                <div className="flex items-start space-x-4">
                                    <div className="bg-primary-50 p-3 rounded-full text-primary-600">
                                        <MapPin size={24} />
                                    </div>
                                    <div>
                                        <div className="text-lg font-bold text-slate-800">Our Location</div>
                                        <p className="text-slate-600">123 Academic Way, Tech City, ST 56789</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-4">
                                    <div className="bg-primary-50 p-3 rounded-full text-primary-600">
                                        <Phone size={24} />
                                    </div>
                                    <div>
                                        <div className="text-lg font-bold text-slate-800">Phone Number</div>
                                        <p className="text-slate-600">+1 (555) 000-1234</p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-4">
                                    <div className="bg-primary-50 p-3 rounded-full text-primary-600">
                                        <Mail size={24} />
                                    </div>
                                    <div>
                                        <div className="text-lg font-bold text-slate-800">Email Address</div>
                                        <p className="text-slate-600">support@icms.com</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-lg block">
                            <h3 className="text-xl font-bold mb-4">Join our community</h3>
                            <p className="text-slate-400 mb-6 leading-relaxed">Stay updated with the latest news, announcements, and events at ICMS.</p>
                            <div className="flex space-x-4">
                                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary-600 cursor-pointer transition-colors">F</div>
                                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary-600 cursor-pointer transition-colors">T</div>
                                <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-primary-600 cursor-pointer transition-colors">L</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
