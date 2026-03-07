import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Filter,
  MapPin,
  Building,
  Briefcase,
  Clock,
  ExternalLink
} from 'lucide-react';

const PlacementServices = () => {
  const { token } = useAuth();
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('opportunities');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    fetchVacancies();
  }, []);

  const fetchVacancies = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/vacancies?isActive=true', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setVacancies(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching vacancies:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (deadline) => {
    const now = new Date();
    const dead = new Date(deadline);
    const diffTime = dead - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'bg-red-100 text-red-700'; // Expired
    if (diffDays <= 7) return 'bg-orange-100 text-orange-700'; // Closing Soon
    return 'bg-green-100 text-green-700'; // Open
  };

  const getStatusText = (deadline) => {
    const now = new Date();
    const dead = new Date(deadline);
    if (dead < now) return 'Closed';
    return 'Open';
  };

  const filteredJobs = vacancies.filter(job =>
    (selectedCategory === 'all' || job.jobType === selectedCategory) &&
    (job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const categories = ['all', 'Full Time', 'Internship', 'Part Time', 'Contract'];

  return (
    <div className="space-y-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-slate-800">Placement & Career Services</h1>

        <div className="flex space-x-6 border-b mb-6 border-slate-200">
          <button
            onClick={() => setActiveTab('opportunities')}
            className={`pb-2 border-b-2 font-medium text-sm ${activeTab === 'opportunities'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
          >
            Job Opportunities
          </button>
          <button className="pb-2 capitalize text-sm font-medium text-slate-400 cursor-not-allowed">
            My Applications (Coming Soon)
          </button>
          <button className="pb-2 capitalize text-sm font-medium text-slate-400 cursor-not-allowed">
            Profile (Coming Soon)
          </button>
        </div>

        {activeTab === 'opportunities' && (
          <>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400" />
                <input
                  className="pl-10 w-full border border-slate-200 rounded-lg py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  placeholder="Search by job title or company..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex gap-2">
                <select
                  className="border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 transition text-slate-600"
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c === 'all' ? 'All Types' : c}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20 text-slate-400">Loading opportunities...</div>
            ) : filteredJobs.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredJobs.map(job => (
                  <div key={job._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-slate-800 hover:text-primary-600 cursor-pointer transition-colors">{job.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Building size={16} className="text-slate-400" />
                          <span className="text-sm text-slate-600 font-medium">{job.company}</span>
                        </div>
                      </div>
                      <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold border border-slate-200">
                        {job.jobType}
                      </span>
                    </div>

                    <p className="text-slate-600 text-sm mb-4 line-clamp-2">{job.description}</p>

                    <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-6">
                      <div className="flex items-center gap-1">
                        <MapPin size={16} /> {job.location}
                      </div>
                      {job.salaryRange && (
                        <div className="flex items-center gap-1">
                          <span className="font-semibold text-slate-700">₹</span> {job.salaryRange}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-xs rounded-full font-bold ${getStatusColor(job.deadline)}`}>
                          {getStatusText(job.deadline)}
                        </span>
                        <span className="text-xs text-slate-400">Due: {new Date(job.deadline).toLocaleDateString()}</span>
                      </div>

                      {job.applyLink ? (
                        <a
                          href={job.applyLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700 transition flex items-center gap-2"
                        >
                          Apply Now <ExternalLink size={14} />
                        </a>
                      ) : (
                        <button className="bg-slate-100 text-slate-400 px-4 py-2 rounded-lg text-sm font-semibold cursor-not-allowed">
                          Apply (External)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-200">
                <Briefcase size={48} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-lg font-medium text-slate-700">No active job postings found</h3>
                <p className="text-slate-500">Check back later for new opportunities.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PlacementServices;
