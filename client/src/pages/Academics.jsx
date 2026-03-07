import React from 'react';
import { BookOpen, Award, Users, Search, ChevronRight, GraduationCap } from 'lucide-react';

const Academics = () => {
    return (
        <div className="min-h-screen bg-slate-50 pt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16">
                    <div>
                        <h1 className="text-4xl font-extrabold text-slate-900 mb-4">Academic Programs</h1>
                        <p className="text-lg text-slate-600">Diverse courses designed to shape the leaders of tomorrow.</p>
                    </div>
                    <div className="relative w-full md:w-96">
                        <input type="text" className="w-full px-5 py-3 pl-12 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm" placeholder="Search courses..." />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[
                        { title: "Computer Science & IT", courses: 15, students: 1200, category: "Engineering" },
                        { title: "Business Administration", courses: 10, students: 800, category: "Management" },
                        { title: "Architecture & Design", courses: 8, students: 450, category: "Creative Arts" },
                        { title: "Biological Sciences", courses: 12, students: 600, category: "Engineering" },
                        { title: "Economics & Finance", courses: 7, students: 550, category: "Management" },
                        { title: "Law & Humanities", courses: 9, students: 500, category: "Liberal Arts" }
                    ].map((dept, i) => (
                        <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:scale-[1.02] transition-all cursor-pointer group">
                            <div className="flex justify-between items-start mb-6">
                                <div className="bg-primary-50 text-primary-600 p-3 rounded-lg"><BookOpen size={24} /></div>
                                <span className="text-[10px] font-bold text-primary-600 uppercase tracking-widest bg-primary-50 px-2 py-1 rounded">{dept.category}</span>
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-4 group-hover:text-primary-700 transition-colors">{dept.title}</h3>
                            <div className="flex items-center space-x-6 text-sm text-slate-500 mb-6">
                                <div className="flex items-center space-x-2 italic"><GraduationCap size={16} /> <span>{dept.courses} Courses</span></div>
                                <div className="flex items-center space-x-2 italic"><Users size={16} /> <span>{dept.students}+ Students</span></div>
                            </div>
                            <div className="pt-6 border-t border-slate-50 flex items-center justify-between text-primary-700 font-bold group-hover:translate-x-1 transition-transform">
                                <span>Explore Programs</span>
                                <ChevronRight size={18} />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <img src="https://images.unsplash.com/photo-1498243639359-2830b7793837?q=80&w=1000&auto=format&fit=crop" className="rounded-3xl shadow-2xl h-[400px] w-full object-cover" alt="Library" />
                    <div className="space-y-8">
                        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-6">
                            <div className="bg-green-100 text-green-600 p-4 rounded-2xl"><Award size={32} /></div>
                            <div>
                                <h4 className="text-xl font-bold text-slate-800 mb-2">Accredited Excellence</h4>
                                <p className="text-slate-600 leading-relaxed">All our programs are internationally recognized and recognized by leading accreditation bodies.</p>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm flex items-start space-x-6">
                            <div className="bg-blue-100 text-blue-600 p-4 rounded-2xl"><BookOpen size={32} /></div>
                            <div>
                                <h4 className="text-xl font-bold text-slate-800 mb-2">Digital Learning</h4>
                                <p className="text-slate-600 leading-relaxed">Access to premium digital libraries, online journals, and global learning networks.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Academics;
