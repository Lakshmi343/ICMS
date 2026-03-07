import React, { useState, useEffect } from 'react';
import { BookOpen, Download, Calendar, FileText, Search, Clock, User, Tag, ChevronRight, Layers, GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';

const AcademicRecords = () => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('notes');
  const [notes, setNotes] = useState([]);
  const [exams, setExams] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (user?.department?._id || user?.department) params.append('department', user.department._id || user.department);
      if (user?.year) params.append('year', user.year);
      if (user?.semester) params.append('semester', user.semester.toString().replace('Semester ', ''));
      if (user?.course?._id || user?.course) params.append('course', user.course._id || user.course);

      const filterObj = Object.fromEntries(params.entries());

      const [notesRes, examsRes] = await Promise.all([
        ApiService.getStudentNotes(token, filterObj).catch(() => ({ notes: [] })),
        ApiService.get(`/exams/student/exams?${params.toString()}`, token).catch(() => ({ data: [] })),
      ]);

      setNotes(notesRes.notes || []);
      setExams(examsRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (noteId, fileName) => {
    try {
      setDownloadingId(noteId);
      const url = ApiService.getDownloadNoteUrl(noteId);
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      alert(`Download failed: ${err.message}`);
    } finally {
      setDownloadingId(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const filteredNotes = notes.filter(n =>
    n.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.tags?.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const upcomingExams = exams.filter(e => new Date(e.examDate) > new Date()).sort((a, b) => new Date(a.examDate) - new Date(b.examDate));
  const pastExams = exams.filter(e => new Date(e.examDate) <= new Date()).sort((a, b) => new Date(b.examDate) - new Date(a.examDate));

  const tabs = [
    { id: 'notes', label: 'Study Notes', icon: BookOpen, count: notes.length },
    { id: 'exams', label: 'Exam Schedule', icon: Calendar, count: upcomingExams.length },
    { id: 'results', label: 'Past Exams', icon: FileText, count: pastExams.length },
  ];

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="w-14 h-14 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium">Loading academic records...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-violet-900 via-indigo-900 to-slate-900 p-10 text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-x-1/4 translate-y-1/4"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/10 rounded-xl">
                <GraduationCap className="w-6 h-6 text-violet-300" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">Academic Records</h1>
            </div>
            <p className="text-indigo-200/80 text-lg font-medium max-w-xl">
              Your study materials, exam schedule, and academic history all in one place.
            </p>
          </div>
          <div className="flex gap-6 items-start shrink-0">
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-5 text-center">
              <div className="text-3xl font-black text-white">{notes.length}</div>
              <div className="text-indigo-300 text-sm mt-1 font-medium">Notes Available</div>
            </div>
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-5 text-center">
              <div className="text-3xl font-black text-white">{upcomingExams.length}</div>
              <div className="text-indigo-300 text-sm mt-1 font-medium">Upcoming Exams</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl space-x-1 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2.5 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-300 whitespace-nowrap flex-1 justify-center ${activeTab === tab.id
                ? 'bg-white text-indigo-600 shadow-md'
                : 'text-slate-500 hover:text-slate-800'
              }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* NOTES TAB */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          <div className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <Search className="w-5 h-5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search by title, description or tags..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-slate-700 placeholder-slate-400 font-medium"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="text-slate-400 hover:text-slate-600 text-sm font-medium">Clear</button>
            )}
          </div>

          {filteredNotes.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <BookOpen className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-700 mb-2">{notes.length === 0 ? 'No Notes Yet' : 'No Results Found'}</h3>
              <p className="text-slate-500">{notes.length === 0 ? 'Your teachers have not uploaded any materials yet.' : 'Try adjusting your search term.'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredNotes.map(note => (
                <div key={note._id} className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col group">
                  <div className="h-2 bg-gradient-to-r from-indigo-500 to-violet-500 group-hover:from-violet-500 group-hover:to-indigo-500 transition-all duration-500"></div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="p-2.5 bg-indigo-50 rounded-xl shrink-0">
                        <FileText className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2">{note.title}</h3>
                        {note.description && <p className="text-slate-500 text-sm mt-1 line-clamp-2">{note.description}</p>}
                      </div>
                    </div>

                    <div className="space-y-2 text-sm text-slate-500 mb-4 flex-1">
                      <div className="flex items-center gap-2"><User className="w-3.5 h-3.5" /><span className="font-medium">{note.uploadedBy?.name || 'Faculty'}</span></div>
                      <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /><span>{new Date(note.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
                      <div className="flex items-center gap-2"><Layers className="w-3.5 h-3.5" /><span>{formatFileSize(note.fileSize)}</span></div>
                    </div>

                    {note.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {note.tags.map((tag, i) => (
                          <span key={i} className="flex items-center gap-1 text-xs font-semibold bg-indigo-50 text-indigo-700 px-2 py-1 rounded-lg">
                            <Tag className="w-3 h-3" />{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <button
                      onClick={() => handleDownload(note._id, note.fileName)}
                      disabled={downloadingId === note._id}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-60 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
                    >
                      {downloadingId === note._id ? (
                        <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Downloading...</>
                      ) : (
                        <><Download className="w-4 h-4" />Download File</>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EXAMS TAB */}
      {activeTab === 'exams' && (
        <div className="space-y-6">
          {upcomingExams.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <Calendar className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-700 mb-2">No Upcoming Exams</h3>
              <p className="text-slate-500">There are no scheduled exams for your current semester.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcomingExams.map((exam, i) => {
                const daysLeft = Math.ceil((new Date(exam.examDate) - new Date()) / (1000 * 60 * 60 * 24));
                const urgency = daysLeft <= 3 ? 'rose' : daysLeft <= 7 ? 'amber' : 'emerald';
                return (
                  <div key={exam._id || i} className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                    <div className={`h-1.5 ${urgency === 'rose' ? 'bg-rose-500' : urgency === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                    <div className="p-7">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <h3 className="font-extrabold text-slate-900 text-xl">{exam.title}</h3>
                          {exam.subject && <p className="text-slate-500 font-medium text-sm mt-1">{exam.subject?.name}</p>}
                        </div>
                        <span className={`text-sm font-bold px-4 py-2 rounded-xl ${urgency === 'rose' ? 'bg-rose-100 text-rose-700' : urgency === 'amber' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {daysLeft === 0 ? 'Today!' : `${daysLeft}d left`}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 rounded-2xl p-4">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Date</p>
                          <p className="font-bold text-slate-800">{new Date(exam.examDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                        </div>
                        <div className="bg-slate-50 rounded-2xl p-4">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Time</p>
                          <p className="font-bold text-slate-800">{exam.startTime || '—'}</p>
                        </div>
                        {exam.venue && (
                          <div className="bg-slate-50 rounded-2xl p-4 col-span-2">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Venue</p>
                            <p className="font-bold text-slate-800">{exam.venue}</p>
                          </div>
                        )}
                        {exam.totalMarks && (
                          <div className="bg-slate-50 rounded-2xl p-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Marks</p>
                            <p className="font-bold text-slate-800">{exam.totalMarks}</p>
                          </div>
                        )}
                        {exam.duration && (
                          <div className="bg-slate-50 rounded-2xl p-4">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Duration</p>
                            <p className="font-bold text-slate-800">{exam.duration} mins</p>
                          </div>
                        )}
                      </div>
                      {exam.instructions && (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-100 rounded-2xl text-sm text-amber-800 font-medium">
                          📋 {exam.instructions}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PAST EXAMS TAB */}
      {activeTab === 'results' && (
        <div className="space-y-6">
          {pastExams.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <FileText className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-700 mb-2">No Past Exams</h3>
              <p className="text-slate-500">Your past exam records will appear here.</p>
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900">Past Exam Records</h3>
                <p className="text-slate-500 mt-1">Historical exam schedule for reference</p>
              </div>
              <div className="divide-y divide-slate-100">
                {pastExams.map((exam, i) => (
                  <div key={exam._id || i} className="p-6 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6 text-slate-500" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{exam.title}</h4>
                        <p className="text-sm text-slate-500 mt-0.5">{exam.subject?.name} • {exam.startTime || ''}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-slate-800">{new Date(exam.examDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      {exam.totalMarks && <p className="text-sm text-slate-500 mt-0.5">{exam.totalMarks} marks</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AcademicRecords;
