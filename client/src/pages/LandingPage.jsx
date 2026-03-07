import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Users, ShieldCheck, ArrowRight, BookOpen, Award, Globe, ChevronLeft, ChevronRight, Star, TrendingUp, Clock, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LandingPage = () => {
    const navigate = useNavigate();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    // Enhanced carousel data with college-focused images
    const carouselSlides = [
        {
            title: "Excellence in Education",
            subtitle: "Transforming Learning Through Innovation",
            description: "Experience next-generation education management with cutting-edge technology and personalized learning paths.",
            image: "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=2000&auto=format&fit=crop",
            stats: { number: "95%", label: "Success Rate" },
            overlay: "from-blue-900/80 via-blue-800/60 to-transparent"
        },
        {
            title: "Modern Campus Life",
            subtitle: "Where Learning Meets Community",
            description: "Discover our vibrant campus community with state-of-the-art facilities and collaborative learning spaces.",
            image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2000&auto=format&fit=crop",
            stats: { number: "100+", label: "Programs" },
            overlay: "from-purple-900/80 via-purple-800/60 to-transparent"
        },
        {
            title: "Advanced Learning",
            subtitle: "Technology-Driven Education",
            description: "Embrace the future of education with our smart classrooms, digital libraries, and interactive learning platforms.",
            image: "https://images.unsplash.com/photo-1581078426770-6d336e5de7bf?q=80&w=2000&auto=format&fit=crop",
            stats: { number: "24/7", label: "Access" },
            overlay: "from-green-900/80 via-green-800/60 to-transparent"
        },
        {
            title: "Research Excellence",
            subtitle: "Innovation & Discovery Hub",
            description: "Join our research-driven environment where groundbreaking ideas meet real-world applications and solutions.",
            image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2000&auto=format&fit=crop",
            stats: { number: "500+", label: "Projects" },
            overlay: "from-orange-900/80 via-orange-800/60 to-transparent"
        },
        {
            title: "Global Network",
            subtitle: "Connect with the World",
            description: "Build international connections and prepare for global career opportunities with our diverse student community.",
            image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2000&auto=format&fit=crop",
            stats: { number: "50+", label: "Countries" },
            overlay: "from-red-900/80 via-red-800/60 to-transparent"
        }
    ];

    // Enhanced features with animations
    const features = [
        { 
            icon: <GraduationCap size={24} />, 
            title: 'Student Portal', 
            desc: 'Manage courses, attendance, and grades with our intuitive dashboard.',
            color: 'from-blue-500 to-blue-600'
        },
        { 
            icon: <Users size={24} />, 
            title: 'Faculty Hub', 
            desc: 'Integrated tools for teaching, assessments, and student engagement.',
            color: 'from-purple-500 to-purple-600'
        },
        { 
            icon: <ShieldCheck size={24} />, 
            title: 'Secure Admin', 
            desc: 'Comprehensive central control with advanced security features.',
            color: 'from-green-500 to-green-600'
        },
    ];

    // Auto-advance carousel
    useEffect(() => {
        if (!isHovered) {
            const timer = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [isHovered, carouselSlides.length]);

    const goToSlide = (index) => setCurrentSlide(index);
    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);

    return (
        <div className="flex flex-col min-h-screen">
            {/* Header */}
            <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <div className="bg-primary-700 p-2 rounded-lg">
                            <GraduationCap className="text-white" size={28} />
                        </div>
                        <span className="text-2xl font-bold text-slate-800 tracking-tight">ICMS</span>
                    </div>
                    <nav className="hidden md:flex space-x-8 text-sm font-medium text-slate-600">
                        <button onClick={() => navigate('/')} className="hover:text-primary-600 transition-colors">Home</button>
                        <button onClick={() => navigate('/about')} className="hover:text-primary-600 transition-colors">About</button>
                        <button onClick={() => navigate('/academics')} className="hover:text-primary-600 transition-colors">Academics</button>
                        <button onClick={() => navigate('/admission')} className="hover:text-primary-600 transition-colors">Admissions</button>
                    </nav>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate('/login')}
                            className="text-sm font-semibold text-primary-700 hover:text-primary-800"
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => navigate('/admission')}
                            className="btn-primary flex items-center space-x-2"
                        >
                            <span>Apply Now</span>
                            <ArrowRight size={16} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Full Coverage College Image Carousel */}
            <section className="relative h-screen overflow-hidden">
                <div className="absolute inset-0">
                    <div 
                        className="relative h-full"
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        <div className="relative h-full">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentSlide}
                                    initial={{ opacity: 0, scale: 1.1 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 1.2, ease: "easeInOut" }}
                                    className="absolute inset-0"
                                >
                                    <div className="relative h-full">
                                        <img
                                            src={carouselSlides[currentSlide].image}
                                            alt={carouselSlides[currentSlide].title}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className={`absolute inset-0 bg-gradient-to-r ${carouselSlides[currentSlide].overlay}`}></div>
                                        
                                        <motion.div 
                                            initial={{ opacity: 0, x: -100 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.5, duration: 0.8 }}
                                            className="absolute inset-0 flex items-center"
                                        >
                                            <div className="max-w-4xl mx-auto px-8 sm:px-12 lg:px-16">
                                                <div className="text-white space-y-8">
                                                    <motion.div 
                                                        className="inline-flex items-center space-x-3 bg-white/20 backdrop-blur-md px-6 py-3 rounded-full border border-white/30"
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: 0.6 }}
                                                    >
                                                        <motion.div
                                                            animate={{ 
                                                                scale: [1, 1.2, 1],
                                                                rotate: [0, 360, 0]
                                                            }}
                                                            transition={{ 
                                                                repeat: Infinity, 
                                                                duration: 3,
                                                                ease: "easeInOut"
                                                            }}
                                                        >
                                                            <Star className="text-yellow-400" size={20} />
                                                        </motion.div>
                                                        <span className="text-sm font-semibold tracking-wide">{carouselSlides[currentSlide].subtitle}</span>
                                                    </motion.div>
                                                    
                                                    <motion.h1 
                                                        className="text-5xl md:text-7xl font-bold leading-tight"
                                                        initial={{ opacity: 0, y: 50 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: 0.7 }}
                                                    >
                                                        {carouselSlides[currentSlide].title}
                                                    </motion.h1>
                                                    
                                                    <motion.p 
                                                        className="text-xl md:text-2xl text-white/90 max-w-3xl leading-relaxed"
                                                        initial={{ opacity: 0, y: 30 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: 0.8 }}
                                                    >
                                                        {carouselSlides[currentSlide].description}
                                                    </motion.p>
                                                    
                                                    <motion.div 
                                                        className="flex flex-col sm:flex-row gap-6"
                                                        initial={{ opacity: 0, y: 50 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: 0.9 }}
                                                    >
                                                        <motion.button
                                                            whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={() => navigate('/admin/login')}
                                                            className="px-10 py-5 bg-gradient-to-r from-white to-gray-100 text-gray-900 font-bold rounded-2xl hover:from-gray-100 hover:to-white transition-all duration-300 shadow-2xl flex items-center justify-center space-x-3"
                                                        >
                                                            <span>Get Started</span>
                                                            <ArrowRight size={20} />
                                                        </motion.button>
                                                        <motion.button
                                                            whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.3)" }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={() => navigate('/about')}
                                                            className="px-10 py-5 bg-white/20 backdrop-blur-md text-white font-bold rounded-2xl hover:bg-white/30 transition-all duration-300 border-2 border-white/40"
                                                        >
                                                            Explore Campus
                                                        </motion.button>
                                                    </motion.div>
                                                </div>
                                            </div>
                                        </motion.div>

                                        {/* Floating Stats Badge */}
                                        <motion.div
                                            initial={{ opacity: 0, y: 50 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 1 }}
                                            className="absolute bottom-12 right-12"
                                        >
                                            <motion.div
                                                animate={{ 
                                                    y: [0, -10, 0],
                                                }}
                                                transition={{ 
                                                    repeat: Infinity, 
                                                    duration: 3,
                                                    ease: "easeInOut"
                                                }}
                                                className="bg-white/95 backdrop-blur-md px-8 py-6 rounded-3xl shadow-2xl border border-white/30"
                                            >
                                                <div className="text-center">
                                                    <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                                        {carouselSlides[currentSlide].stats.number}
                                                    </div>
                                                    <div className="text-sm text-gray-600 font-semibold mt-1">
                                                        {carouselSlides[currentSlide].stats.label}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        </motion.div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Enhanced Navigation Arrows */}
                        <motion.button
                            whileHover={{ scale: 1.1, backgroundColor: "rgba(255,255,255,0.95)" }}
                            whileTap={{ scale: 0.9 }}
                            onClick={prevSlide}
                            className="absolute left-8 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-md p-4 rounded-full shadow-2xl transition-all duration-300 group"
                        >
                            <ChevronLeft className="text-gray-800 group-hover:text-blue-600 transition-colors" size={28} />
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.1, backgroundColor: "rgba(255,255,255,0.95)" }}
                            whileTap={{ scale: 0.9 }}
                            onClick={nextSlide}
                            className="absolute right-8 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-md p-4 rounded-full shadow-2xl transition-all duration-300 group"
                        >
                            <ChevronRight className="text-gray-800 group-hover:text-blue-600 transition-colors" size={28} />
                        </motion.button>

                        {/* Enhanced Dots Indicator */}
                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-3 bg-white/20 backdrop-blur-md px-6 py-3 rounded-full">
                            {carouselSlides.map((_, index) => (
                                <motion.button
                                    key={index}
                                    onClick={() => goToSlide(index)}
                                    className={`h-3 rounded-full transition-all duration-500 ${
                                        currentSlide === index 
                                            ? 'bg-white w-12' 
                                            : 'bg-white/50 hover:bg-white/75 w-3'
                                    }`}
                                    whileHover={{ scale: 1.2 }}
                                    whileTap={{ scale: 0.8 }}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <motion.div 
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white"
                    animate={{ 
                        y: [0, 10, 0],
                        opacity: [0.5, 1, 0.5]
                    }}
                    transition={{ 
                        repeat: Infinity, 
                        duration: 2,
                        ease: "easeInOut"
                    }}
                >
                    <div className="flex flex-col items-center space-y-2">
                        <span className="text-sm font-medium">Scroll</span>
                        <motion.div
                            animate={{ y: [0, 5, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                            <ChevronRight size={20} className="rotate-90" />
                        </motion.div>
                    </div>
                </motion.div>
            </section>

            {/* Enhanced Features Section */}
            <section className="py-24 bg-gradient-to-br from-white to-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="text-center space-y-4 mb-16"
                    >
                        <h2 className="text-4xl font-bold text-slate-900">Why Choose ICMS?</h2>
                        <p className="text-slate-500 max-w-2xl mx-auto text-lg">
                            A comprehensive platform designed to streamline administrative tasks and enhance the learning experience.
                        </p>
                    </motion.div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: i * 0.1 }}
                                viewport={{ once: true }}
                                whileHover={{ 
                                    y: -10,
                                    boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
                                }}
                                className="group relative p-8 rounded-3xl border border-slate-100 hover:border-transparent bg-white transition-all duration-300"
                            >
                                <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-300`}></div>
                                
                                <motion.div 
                                    className={`bg-gradient-to-r ${f.color} text-white p-4 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300`}
                                    whileHover={{ rotate: 360 }}
                                    transition={{ duration: 0.6 }}
                                >
                                    {f.icon}
                                </motion.div>
                                
                                <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-blue-600 group-hover:to-purple-600 transition-all duration-300">
                                    {f.title}
                                </h3>
                                <p className="text-slate-600 leading-relaxed">{f.desc}</p>
                                
                                <motion.button
                                    whileHover={{ x: 5 }}
                                    className="mt-6 flex items-center text-blue-600 font-medium group-hover:text-purple-600 transition-colors"
                                >
                                    Learn More
                                    <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </motion.button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Interactive Stats Section */}
            <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl font-bold mb-4">Trusted by Educational Institutions</h2>
                        <p className="text-blue-100 text-lg">Join thousands of students and educators worldwide</p>
                    </motion.div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {[
                            { icon: <Users size={32} />, number: "5,000+", label: "Active Students" },
                            { icon: <GraduationCap size={32} />, number: "200+", label: "Expert Faculty" },
                            { icon: <BookOpen size={32} />, number: "50+", label: "Courses" },
                            { icon: <Award size={32} />, number: "98%", label: "Success Rate" }
                        ].map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6, delay: i * 0.1 }}
                                viewport={{ once: true }}
                                whileHover={{ scale: 1.05 }}
                                className="text-center"
                            >
                                <div className="bg-white/20 backdrop-blur-sm p-6 rounded-2xl mb-4 inline-block">
                                    {stat.icon}
                                </div>
                                <div className="text-3xl font-bold mb-2">{stat.number}</div>
                                <div className="text-blue-100">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Interactive CTA Section */}
            <section className="py-24 bg-gradient-to-br from-slate-50 to-blue-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                        className="bg-white rounded-3xl shadow-2xl p-12 border border-slate-100"
                    >
                        <motion.div
                            animate={{ 
                                scale: [1, 1.05, 1],
                                rotate: [0, 1, 0]
                            }}
                            transition={{ 
                                repeat: Infinity, 
                                duration: 4,
                                ease: "easeInOut"
                            }}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8"
                        >
                            <Zap className="text-white" size={36} />
                        </motion.div>
                        
                        <h2 className="text-4xl font-bold text-slate-900 mb-6">
                            Ready to Transform Your Educational Experience?
                        </h2>
                        <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
                            Join thousands of students and educators who are already benefiting from our comprehensive management system.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/admin/login')}
                                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
                            >
                                <span>Get Started Now</span>
                                <ArrowRight size={18} />
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/contact')}
                                className="px-8 py-4 bg-white text-slate-700 font-semibold rounded-xl border-2 border-slate-200 hover:border-blue-300 hover:text-blue-600 transition-all duration-300"
                            >
                                Schedule Demo
                            </motion.button>
                        </div>
                        
                        <div className="mt-8 flex items-center justify-center space-x-8 text-sm text-slate-500">
                            <div className="flex items-center space-x-2">
                                <Clock size={16} />
                                <span>Quick Setup</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <TrendingUp size={16} />
                                <span>24/7 Support</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Star size={16} />
                                <span>Free Trial</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 text-slate-400 py-12 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
                        <div className="flex items-center space-x-2">
                            <GraduationCap className="text-primary-500" size={24} />
                            <span className="text-xl font-bold text-white tracking-tight">ICMS</span>
                        </div>
                        <div className="flex space-x-8 text-sm font-medium">
                            <button onClick={() => navigate('/services')} className="hover:text-white transition-colors">Services</button>
                            <button onClick={() => navigate('/about')} className="hover:text-white transition-colors">Privacy</button>
                            <button onClick={() => navigate('/contact')} className="hover:text-white transition-colors">Contact</button>
                        </div>
                        <div className="text-sm">
                            © 2026 ICMS. Built for Academic Excellence.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
