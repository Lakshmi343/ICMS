import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
    FileText, Clock, CheckCircle, AlertCircle, Upload,
    X, BookOpen, User, Award, ChevronRight,
    Calendar, Send, RotateCcw, AlertTriangle, Download,
    Paperclip, Trash2, Eye
} from 'lucide-react';

/* ─── Toast ──────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
    <div className={`fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5
        rounded-xl shadow-2xl text-white text-sm font-medium
        ${type === 'success' ? 'bg-emerald-500' : type === 'warning' ? 'bg-amber-500' : 'bg-red-500'}`}>
        {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        <span>{msg}</span>
        <button onClick={onClose} className="ml-1 opacity-70 hover:opacity-100"><X size={16} /></button>
    </div>
);

/* ─── Status config ───────────────────────────────── */
const STATUS_CFG = {
    Pending:   { label: 'Pending',   bg: 'bg-gray-100',    text: 'text-gray-600',    dot: 'bg-gray-400'    },
    Submitted: { label: 'Submitted', bg: 'bg-blue-100',    text: 'text-blue-700',    dot: 'bg-blue-500'    },
    Late:      { label: 'Late',      bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-400'   },
    Graded:    { label: 'Graded',    bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
    Missing:   { label: 'Missing',   bg: 'bg-red-100',     text: 'text-red-700',     dot: 'bg-red-500'     },
};

const StatusBadge = ({ status }) => {
    const cfg = STATUS_CFG[status] || STATUS_CFG.Pending;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.bg} ${cfg.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
};

/* ─── File type icon helper ───────────────────────── */
const fileIcon = (name = '') => {
    const ext = name.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png'].includes(ext)) return '🖼️';
    if (ext === 'pdf') return '📄';
    if (['doc', 'docx'].includes(ext)) return '📝';
    if (['ppt', 'pptx'].includes(ext)) return '📊';
    if (['xls', 'xlsx'].includes(ext)) return '📈';
    if (ext === 'zip') return '🗜️';
    return '📎';
};

/* ─── Days-left badge ─────────────────────────────── */
const DaysLeft = ({ dueDate, status }) => {
    if (['Submitted', 'Late', 'Graded'].includes(status)) return null;
    const diff = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff < 0)  return <span className="text-xs font-bold text-red-500">⚠ Overdue {Math.abs(diff)}d</span>;
    if (diff === 0) return <span className="text-xs font-bold text-red-600">⚠ Due Today!</span>;
    if (diff <= 2)  return <span className="text-xs font-bold text-amber-600">⏰ {diff}d left</span>;
    return <span className="text-xs text-gray-400">{diff} days left</span>;
};

/* ─────────────────────────────────────────────────────
   SUBMIT MODAL
───────────────────────────────────────────────────── */
const SubmitModal = ({ assignment, onClose, onDone }) => {
    const { token } = useAuth();
    const [file, setFile] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [toast, setToast] = useState(null);
    const dropRef = useRef(null);
    const inputRef = useRef(null);

    const my = assignment.mySubmission;
    const isOverdue = new Date(assignment.dueDate) < new Date();
    const canSubmit = !my || my.status === 'Pending';

    const showToast = (msg, type = 'error') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3500);
    };

    /* Drag-and-drop */
    const onDragOver = (e) => { e.preventDefault(); dropRef.current?.classList.add('border-indigo-500', 'bg-indigo-50'); };
    const onDragLeave = () => { dropRef.current?.classList.remove('border-indigo-500', 'bg-indigo-50'); };
    const onDrop = (e) => {
        e.preventDefault();
        dropRef.current?.classList.remove('border-indigo-500', 'bg-indigo-50');
        const dropped = e.dataTransfer.files[0];
        if (dropped) validateAndSet(dropped);
    };

    const validateAndSet = (f) => {
        const MAX = 20 * 1024 * 1024;
        const allowed = ['application/pdf','application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'text/plain','application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'image/jpeg','image/png','image/jpg',
            'application/zip','application/x-zip-compressed'];
        if (!allowed.includes(f.type)) {
            showToast('File type not allowed. Use PDF, Word, PPT, Excel, Image, or ZIP');
            return;
        }
        if (f.size > MAX) { showToast('File too large. Max size is 20 MB'); return; }
        setFile(f);
    };

    const handleSubmit = async () => {
        try {
            setSubmitting(true);
            // Animate a fake progress bar
            const iv = setInterval(() => setProgress(p => Math.min(p + 10, 85)), 200);
            await ApiService.studentSubmitAssignment(token, assignment._id, file || null);
            clearInterval(iv);
            setProgress(100);
            setTimeout(() => { onDone(); onClose(); }, 600);
        } catch (e) {
            setProgress(0);
            showToast(e.message || 'Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                {/* Header */}
                <div className={`p-6 text-white ${isOverdue
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600'
                    : 'bg-gradient-to-r from-indigo-600 to-purple-700'}`}>
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                            <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">
                                {isOverdue ? '⚠ Late Submission' : 'Submit Assignment'}
                            </p>
                            <h2 className="text-lg font-bold truncate">{assignment.title}</h2>
                            <p className="text-white/70 text-sm mt-1 flex items-center gap-1.5">
                                <Award size={13} /> Max marks: {assignment.maxMarks} &nbsp;•&nbsp;
                                <Calendar size={13} />
                                Due {new Date(assignment.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </p>
                        </div>
                        <button onClick={onClose} disabled={submitting}
                            className="p-2 hover:bg-white/20 rounded-xl transition-colors shrink-0">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-5">

                    {/* Already submitted display */}
                    {my?.status === 'Submitted' || my?.status === 'Late' ? (
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                            <p className="font-bold text-blue-700 flex items-center gap-2">
                                <CheckCircle size={17} /> Already Submitted
                            </p>
                            <p className="text-sm text-blue-600 mt-1">
                                Submitted on {new Date(my.submittedAt).toLocaleString('en-IN')}
                            </p>
                            {my.fileName && (
                                <div className="mt-3 flex items-center gap-2 bg-white border border-blue-200 rounded-lg px-3 py-2">
                                    <span className="text-lg">{fileIcon(my.fileName)}</span>
                                    <span className="text-sm font-medium text-gray-700 truncate flex-1">{my.fileName}</span>
                                    {my.fileUrl && (
                                        <a href={my.fileUrl} target="_blank" rel="noreferrer"
                                            className="text-indigo-600 hover:text-indigo-700 shrink-0">
                                            <Download size={16} />
                                        </a>
                                    )}
                                </div>
                            )}
                            <p className="text-xs text-blue-500 mt-3 font-medium">
                                You can resubmit below to replace your file.
                            </p>
                        </div>
                    ) : null}

                    {/* Graded — no more submissions */}
                    {my?.status === 'Graded' ? (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 text-center">
                            <Award size={32} className="text-emerald-600 mx-auto mb-2" />
                            <p className="font-bold text-emerald-700 text-lg">Already Graded!</p>
                            <p className="text-emerald-600 mt-1">
                                Score: <span className="font-black">{my.marksObtained}/{assignment.maxMarks}</span>
                            </p>
                            {my.feedback && <p className="text-sm text-emerald-600 mt-2 italic">"{my.feedback}"</p>}
                        </div>
                    ) : (
                        <>
                            {/* Drop zone */}
                            <div
                                ref={dropRef}
                                onDragOver={onDragOver}
                                onDragLeave={onDragLeave}
                                onDrop={onDrop}
                                onClick={() => inputRef.current?.click()}
                                className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer
                                    hover:border-indigo-400 hover:bg-indigo-50/40 transition-all duration-200 group">
                                <input ref={inputRef} type="file" className="hidden"
                                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.zip"
                                    onChange={e => e.target.files[0] && validateAndSet(e.target.files[0])} />

                                {file ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <span className="text-4xl">{fileIcon(file.name)}</span>
                                        <p className="font-bold text-gray-900 text-sm max-w-xs truncate">{file.name}</p>
                                        <p className="text-xs text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                        <button
                                            onClick={e => { e.stopPropagation(); setFile(null); }}
                                            className="mt-1 flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-semibold">
                                            <Trash2 size={13} /> Remove file
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center
                                            group-hover:bg-indigo-200 transition-colors">
                                            <Upload size={26} className="text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-700 text-sm">Drop your file here</p>
                                            <p className="text-xs text-gray-400 mt-0.5">or <span className="text-indigo-600 font-semibold">click to browse</span></p>
                                        </div>
                                        <p className="text-xs text-gray-400">
                                            PDF, Word, PPT, Excel, Image, ZIP &nbsp;•&nbsp; Max 20 MB
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* No-file note */}
                            {!file && (
                                <p className="text-center text-xs text-gray-400">
                                    💡 File is optional — you can submit without a file to mark completion
                                </p>
                            )}

                            {/* Upload progress bar */}
                            {submitting && (
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs font-medium text-gray-500">
                                        <span>Uploading…</span>
                                        <span>{progress}%</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300"
                                            style={{ width: `${progress}%` }} />
                                    </div>
                                </div>
                            )}

                            {/* Late warning */}
                            {isOverdue && (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2.5">
                                    <AlertTriangle size={16} className="text-amber-600 mt-0.5 shrink-0" />
                                    <p className="text-sm text-amber-700 font-medium">
                                        Due date has passed. This will be marked as a <strong>late submission</strong>.
                                    </p>
                                </div>
                            )}

                            {/* Action buttons */}
                            <div className="flex gap-3 pt-1">
                                <button onClick={onClose} disabled={submitting}
                                    className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600
                                        hover:bg-gray-50 transition-all disabled:opacity-50">
                                    Cancel
                                </button>
                                <button onClick={handleSubmit} disabled={submitting}
                                    className={`flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2
                                        transition-all disabled:opacity-60
                                        ${isOverdue
                                            ? 'bg-gradient-to-r from-amber-500 to-orange-600 shadow-amber-100 shadow-lg'
                                            : 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-indigo-100 shadow-lg hover:shadow-xl'}`}>
                                    {submitting
                                        ? <><RotateCcw size={16} className="animate-spin" /> Submitting…</>
                                        : <><Send size={16} /> {isOverdue ? 'Submit Late' : 'Submit Assignment'}</>}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────────────────
   DETAIL MODAL (view-only / graded result)
───────────────────────────────────────────────────── */
const DetailModal = ({ assignment, onClose, onOpenSubmit }) => {
    const my = assignment.mySubmission;
    const isOverdue = new Date(assignment.dueDate) < new Date();
    const canSubmit = !my || my.status === 'Pending' || my.status === 'Submitted' || my.status === 'Late';

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-700 p-6 rounded-t-2xl text-white">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                            <span className="text-indigo-200 text-xs font-semibold uppercase tracking-wider">
                                {assignment.subject}
                            </span>
                            <h2 className="text-xl font-bold mt-1">{assignment.title}</h2>
                            <p className="text-indigo-200 text-sm mt-1 flex items-center gap-1">
                                <User size={13} /> {assignment.createdBy?.name}
                            </p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-5">
                    {/* Meta */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <p className="text-xs text-gray-400 font-medium uppercase">Due Date</p>
                            <p className="font-bold text-gray-900 mt-1 text-sm">
                                {new Date(assignment.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                            {isOverdue && <p className="text-xs text-red-500 font-semibold mt-0.5">Overdue</p>}
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <p className="text-xs text-gray-400 font-medium uppercase">Max Marks</p>
                            <p className="font-black text-gray-900 mt-1 text-3xl">{assignment.maxMarks}</p>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 text-center">
                            <p className="text-xs text-gray-400 font-medium uppercase">My Status</p>
                            <div className="mt-2 flex justify-center">
                                <StatusBadge status={my?.status || 'Pending'} />
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    {assignment.description && (
                        <div>
                            <h4 className="text-sm font-bold text-gray-700 mb-2">📋 Description</h4>
                            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                {assignment.description}
                            </div>
                        </div>
                    )}

                    {/* Graded result */}
                    {my?.status === 'Graded' && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
                            <h4 className="font-bold text-emerald-700 flex items-center gap-2 mb-3">
                                <Award size={18} /> Your Result
                            </h4>
                            <div className="flex items-center gap-6">
                                <div>
                                    <p className="text-xs text-emerald-600 font-medium">Marks Obtained</p>
                                    <p className="text-4xl font-black text-emerald-700">
                                        {my.marksObtained}
                                        <span className="text-base font-medium text-emerald-500">/{assignment.maxMarks}</span>
                                    </p>
                                </div>
                                {my.feedback && (
                                    <div className="flex-1">
                                        <p className="text-xs text-emerald-600 font-medium">Feedback</p>
                                        <p className="text-sm text-emerald-800 mt-1 font-medium italic">"{my.feedback}"</p>
                                    </div>
                                )}
                            </div>
                            {/* Progress bar */}
                            <div className="mt-4 h-2 bg-emerald-200 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 rounded-full"
                                    style={{ width: `${Math.round((my.marksObtained / assignment.maxMarks) * 100)}%` }} />
                            </div>
                            <p className="text-xs text-emerald-600 mt-1 text-right font-semibold">
                                {Math.round((my.marksObtained / assignment.maxMarks) * 100)}%
                            </p>
                        </div>
                    )}

                    {/* Submitted file */}
                    {my?.fileName && my.status !== 'Pending' && (
                        <div>
                            <h4 className="text-sm font-bold text-gray-700 mb-2">📎 Submitted File</h4>
                            <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3">
                                <span className="text-2xl">{fileIcon(my.fileName)}</span>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-800 text-sm truncate">{my.fileName}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        Submitted {new Date(my.submittedAt).toLocaleString('en-IN')}
                                    </p>
                                </div>
                                {my.fileUrl && (
                                    <a href={my.fileUrl} target="_blank" rel="noreferrer"
                                        className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-xs font-bold
                                            rounded-lg hover:bg-indigo-700 transition-colors shrink-0">
                                        <Download size={14} /> Download
                                    </a>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Submit / Resubmit button */}
                    {my?.status !== 'Graded' && (
                        <button onClick={() => { onClose(); onOpenSubmit(assignment); }}
                            className={`w-full py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2
                                transition-all shadow-lg hover:shadow-xl
                                ${isOverdue
                                    ? 'bg-gradient-to-r from-amber-500 to-orange-600'
                                    : my?.status === 'Submitted' || my?.status === 'Late'
                                        ? 'bg-gradient-to-r from-blue-500 to-indigo-600'
                                        : 'bg-gradient-to-r from-indigo-600 to-purple-700'}`}>
                            <Upload size={18} />
                            {my?.status === 'Submitted' || my?.status === 'Late'
                                ? 'Resubmit / Change File'
                                : isOverdue ? 'Submit Late' : 'Submit Assignment'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

/* ════════════════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════════════════ */
export default function StudentAssignments() {
    const { token } = useAuth();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [detailModal, setDetailModal] = useState(null);   // assignment or null
    const [submitModal, setSubmitModal] = useState(null);   // assignment or null
    const [filter, setFilter] = useState('all');

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 4000);
    };

    const load = useCallback(async () => {
        try {
            setLoading(true);
            const res = await ApiService.getStudentAssignments(token);
            setAssignments(res.data || []);
        } catch (e) {
            showToast(e.message, 'error');
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => { load(); }, [load]);

    /* ── Stat groups ── */
    const pending   = assignments.filter(a => !a.mySubmission || a.mySubmission.status === 'Pending');
    const submitted = assignments.filter(a => ['Submitted', 'Late'].includes(a.mySubmission?.status));
    const graded    = assignments.filter(a => a.mySubmission?.status === 'Graded');
    const overdue   = pending.filter(a => new Date(a.dueDate) < new Date());

    const filtered =
        filter === 'pending'   ? pending
        : filter === 'submitted' ? submitted
        : filter === 'graded'    ? graded
        : assignments;

    return (
        <div className="space-y-6">
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

            {/* Modals */}
            {detailModal && (
                <DetailModal
                    assignment={detailModal}
                    onClose={() => setDetailModal(null)}
                    onOpenSubmit={(a) => setSubmitModal(a)}
                />
            )}
            {submitModal && (
                <SubmitModal
                    assignment={submitModal}
                    onClose={() => setSubmitModal(null)}
                    onDone={() => { load(); showToast('Assignment submitted! ✅'); }}
                />
            )}

            {/* ── Page Header ── */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2.5">
                        <FileText className="w-7 h-7 text-indigo-600" />
                        My Assignments
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">View, upload, and track your class assignments</p>
                </div>
                <button onClick={load}
                    className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 bg-white rounded-xl
                        text-sm text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
                    <RotateCcw size={15} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            {/* ── Overdue Alert ── */}
            {overdue.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl px-5 py-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                    <div>
                        <p className="font-bold text-red-700">
                            {overdue.length} overdue assignment{overdue.length > 1 ? 's' : ''}!
                        </p>
                        <p className="text-sm text-red-600 mt-0.5">Submit as soon as possible to avoid a zero grade.</p>
                    </div>
                </div>
            )}

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total',     value: assignments.length, color: 'indigo', key: 'all' },
                    { label: 'Pending',   value: pending.length,     color: 'amber',  key: 'pending' },
                    { label: 'Submitted', value: submitted.length,   color: 'blue',   key: 'submitted' },
                    { label: 'Graded',    value: graded.length,      color: 'emerald',key: 'graded' },
                ].map(s => (
                    <button key={s.key} onClick={() => setFilter(s.key)}
                        className={`rounded-2xl p-5 text-left border-2 transition-all hover:scale-[1.02] active:scale-100
                            ${filter === s.key
                                ? `border-${s.color}-400 bg-${s.color}-50 shadow-lg`
                                : 'border-gray-100 bg-white hover:border-gray-200 shadow-sm'}`}>
                        <p className="text-3xl font-black text-gray-900">{s.value}</p>
                        <p className="text-sm font-semibold text-gray-500 mt-1">{s.label}</p>
                    </button>
                ))}
            </div>

            {/* ── Filter Tabs ── */}
            <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl w-fit">
                {[
                    { key: 'all',       label: 'All' },
                    { key: 'pending',   label: '⏳ Pending' },
                    { key: 'submitted', label: '📤 Submitted' },
                    { key: 'graded',    label: '🏅 Graded' },
                ].map(t => (
                    <button key={t.key} onClick={() => setFilter(t.key)}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all
                            ${filter === t.key ? 'bg-white text-indigo-700 shadow' : 'text-gray-500 hover:text-gray-800'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ── Assignment List ── */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 text-gray-400">
                    <FileText size={48} className="mb-3 opacity-20" />
                    <p className="font-semibold">No {filter !== 'all' ? filter : ''} assignments</p>
                    <p className="text-sm mt-1">Your teacher hasn't posted anything here yet</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(a => {
                        const my = a.mySubmission;
                        const status = my?.status || 'Pending';
                        const isOverdueItem = new Date(a.dueDate) < new Date() && status === 'Pending';
                        const hasFile = my?.fileName;

                        return (
                            <div key={a._id}
                                className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all cursor-pointer
                                    group hover:-translate-y-0.5 duration-200
                                    ${isOverdueItem ? 'border-red-200 bg-red-50/20' : 'border-gray-100'}`}>

                                <div className="flex items-center gap-4 p-5">
                                    {/* Icon */}
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0
                                        ${isOverdueItem       ? 'bg-red-100 text-red-600'
                                        : status === 'Graded'    ? 'bg-emerald-100 text-emerald-600'
                                        : status === 'Submitted' ? 'bg-blue-100 text-blue-600'
                                        : status === 'Late'      ? 'bg-amber-100 text-amber-600'
                                        : 'bg-indigo-100 text-indigo-600'}`}>
                                        <FileText size={22} />
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="font-bold text-gray-900 truncate">{a.title}</h3>
                                            <StatusBadge status={status} />
                                            {isOverdueItem && (
                                                <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                                                    ⚠ Overdue
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-gray-400">
                                            <span className="flex items-center gap-1"><BookOpen size={11} /> {a.subject}</span>
                                            <span className="flex items-center gap-1"><User size={11} /> {a.createdBy?.name}</span>
                                            <span className="flex items-center gap-1"><Award size={11} /> {a.maxMarks} marks</span>
                                            {hasFile && (
                                                <span className="flex items-center gap-1 text-indigo-500 font-semibold">
                                                    <Paperclip size={11} /> {my.fileName}
                                                </span>
                                            )}
                                            {my?.status === 'Graded' && my.marksObtained != null && (
                                                <span className="font-bold text-emerald-600">
                                                    Score: {my.marksObtained}/{a.maxMarks} ({Math.round((my.marksObtained / a.maxMarks) * 100)}%)
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right side */}
                                    <div className="text-right shrink-0 space-y-1.5">
                                        <p className="text-xs text-gray-400 flex items-center gap-1 justify-end">
                                            <Calendar size={11} />
                                            {new Date(a.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                        </p>
                                        <DaysLeft dueDate={a.dueDate} status={status} />
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex items-center gap-2 shrink-0">
                                        {/* View details */}
                                        <button onClick={() => setDetailModal(a)}
                                            className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                                            <Eye size={18} />
                                        </button>

                                        {/* Submit / Resubmit */}
                                        {status !== 'Graded' && (
                                            <button onClick={() => setSubmitModal(a)}
                                                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white
                                                    transition-all hover:scale-105 active:scale-100
                                                    ${isOverdueItem
                                                        ? 'bg-amber-500 hover:bg-amber-600'
                                                        : status === 'Submitted' || status === 'Late'
                                                            ? 'bg-blue-500 hover:bg-blue-600'
                                                            : 'bg-indigo-600 hover:bg-indigo-700'}`}>
                                                <Upload size={13} />
                                                {status === 'Submitted' || status === 'Late' ? 'Resubmit' : 'Submit'}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Graded progress bar */}
                                {my?.status === 'Graded' && my.marksObtained != null && (
                                    <div className="px-5 pb-4">
                                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-700"
                                                style={{ width: `${Math.round((my.marksObtained / a.maxMarks) * 100)}%` }} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
