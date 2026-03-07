import React from 'react';
import { Layout, Zap, Shield, Monitor, Edit, Eye, Plus, ChevronRight } from 'lucide-react';

const ServicesAdmin = () => {
    const services = [
        { id: 1, name: 'Student Portal', icon: <Monitor />, status: 'Online', users: '1.2k', load: '12%' },
        { id: 2, name: 'Faculty Hub', icon: <Layout />, status: 'Online', users: '124', load: '45%' },
        { id: 3, name: 'Digital Library', icon: <Zap />, status: 'Maintenance', users: '-', load: '-' },
        { id: 4, name: 'Admin Control', icon: <Shield />, status: 'Online', users: '12', load: '8%' },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">System Services</h1>
                    <p className="text-slate-500">Monitor and manage the status of institutional digital services.</p>
                </div>
                <button className="btn-primary flex items-center space-x-2 px-6">
                    <Plus size={20} />
                    <span>New Service</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {services.map((service) => (
                    <div key={service.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group transition-all hover:shadow-lg">
                        <div className="flex justify-between items-start mb-6">
                            <div className="bg-primary-50 text-primary-700 p-3 rounded-xl group-hover:bg-primary-700 group-hover:text-white transition-all">
                                {service.icon}
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded italic ${service.status === 'Online' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                }`}>{service.status}</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-4">{service.name}</h3>
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-xs font-bold text-slate-400 italic">
                                <span>Active Users</span>
                                <span className="text-slate-600">{service.users}</span>
                            </div>
                            <div className="flex justify-between text-xs font-bold text-slate-400 italic">
                                <span>Server Load</span>
                                <span className="text-slate-600">{service.load}</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-50">
                            <button className="flex items-center justify-center space-x-1 py-1.5 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-primary-700 transition-all">
                                <Edit size={14} />
                                <span className="text-[10px] font-bold italic">Edit</span>
                            </button>
                            <button className="flex items-center justify-center space-x-1 py-1.5 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-primary-700 transition-all">
                                <Eye size={14} />
                                <span className="text-[10px] font-bold italic">Config</span>
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-slate-900 rounded-3xl p-10 text-white flex flex-col lg:flex-row items-center justify-between gap-8 mt-12 overflow-hidden relative">
                <div className="relative z-10 flex-1">
                    <h2 className="text-3xl font-extrabold mb-4">Service Reliability Report</h2>
                    <p className="text-slate-400 leading-relaxed mb-6">Your institutional services have maintained 99.9% uptime over the last 30 days. No critical incidents reported.</p>
                    <button className="text-primary-400 font-bold flex items-center space-x-2 italic">
                        <span>View Detailed Uptime Analytics</span>
                        <ChevronRight size={18} />
                    </button>
                </div>
                <div className="w-full lg:w-48 h-48 bg-primary-700/30 rounded-full border border-primary-500/50 flex flex-col items-center justify-center relative z-10">
                    <div className="text-4xl font-black text-primary-400 italic">99.9%</div>
                    <div className="text-[10px] font-bold text-primary-300 uppercase tracking-widest mt-1">Uptime</div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2"></div>
            </div>
        </div>
    );
};

export default ServicesAdmin;
