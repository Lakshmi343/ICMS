// import React, { useState, useEffect } from 'react';
// import { useAuth } from '../../context/AuthContext';
// import ApiService from '../../services/api';
// import {
//     DollarSign,
//     Users,
//     TrendingUp,
//     AlertCircle,
//     Calendar,
//     Filter,
//     Search,
//     Eye,
//     CreditCard,
//     Clock,
//     CheckCircle,
//     XCircle,
//     Plus,
//     Edit,
//     Trash2
// } from 'lucide-react';

// const FeeManagement = () => {
//     const { user, token } = useAuth();
//     const [activeTab, setActiveTab] = useState('structures');
//     const [loading, setLoading] = useState(false);
//     const [message, setMessage] = useState({ type: '', text: '' });
//     const [statistics, setStatistics] = useState(null);
//     const [feeStructures, setFeeStructures] = useState([]);
//     const [payments, setPayments] = useState([]);
//     const [departments, setDepartments] = useState([]);
//     const [courses, setCourses] = useState([]);
//     const [students, setStudents] = useState([]);

//     // Filters
//     const [filters, setFilters] = useState({
//         department: '',
//         course: '',
//         year: '',
//         semester: '',
//         academicYear: '',
//         paymentStatus: ''
//     });

//     // Form data for fee structure
//     const [formData, setFormData] = useState({
//         name: '',
//         description: '',
//         department: '',
//         course: '',
//         year: '',
//         semester: '',
//         feeComponents: [{ name: '', amount: 0, description: '' }],
//         dueDate: '',
//         lateFee: 0,
//         lateFeeType: 'fixed',
//         academicYear: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)
//     });

//     useEffect(() => {
//         fetchDepartments();
//         fetchCourses();
//         fetchStudents();
//         fetchStatistics();
//         fetchFeeStructures();
//         fetchPayments();
//     }, []);

//     const fetchDepartments = async () => {
//         try {
//             const response = await ApiService.get('/academic/departments', token);
//             setDepartments(response.departments || []);
//         } catch (error) {
//             console.error('Failed to fetch departments:', error);
//         }
//     };

//     const fetchCourses = async () => {
//         try {
//             const response = await ApiService.get('/academic/courses', token);
//             setCourses(response.courses || []);
//         } catch (error) {
//             console.error('Failed to fetch courses:', error);
//         }
//     };

//     const fetchStudents = async () => {
//         try {
//             const response = await ApiService.get('/users/role/Student', token);
//             setStudents(response.users || []);
//         } catch (error) {
//             console.error('Failed to fetch students:', error);
//         }
//     };

//     const fetchStatistics = async () => {
//         try {
//             const response = await ApiService.get('/fee/statistics', token);
//             setStatistics(response.statistics);
//         } catch (error) {
//             console.error('Failed to fetch statistics:', error);
//         }
//     };

//     const fetchFeeStructures = async () => {
//         try {
//             setLoading(true);
//             const response = await ApiService.get('/fee/structures', token);
//             setFeeStructures(response.feeStructures || []);
//         } catch (error) {
//             setMessage({ type: 'error', text: error.message });
//         } finally {
//             setLoading(false);
//         }
//     };

//     const fetchPayments = async () => {
//         try {
//             setLoading(true);
//             const params = new URLSearchParams();
//             Object.entries(filters).forEach(([key, value]) => {
//                 if (value) params.append(key, value);
//             });

//             const response = await ApiService.get(`/fee/payments?${params}`, token);
//             setPayments(response.payments || []);
//         } catch (error) {
//             setMessage({ type: 'error', text: error.message });
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleCreateFeeStructure = async (e) => {
//         e.preventDefault();
//         try {
//             setLoading(true);
//             await ApiService.post('/fee/structure', formData, token);
//             setMessage({ type: 'success', text: 'Fee structure created successfully!' });
//             resetForm();
//             fetchFeeStructures();
//         } catch (error) {
//             setMessage({ type: 'error', text: error.message });
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleGeneratePayments = async (structureId) => {
//         if (!window.confirm('Are you sure you want to generate fee payments for all eligible students?')) return;

//         try {
//             setLoading(true);
//             await ApiService.post('/fee/generate-payments', {
//                 feeStructureId: structureId,
//                 academicYear: formData.academicYear,
//                 semester: formData.semester
//             }, token);
//             setMessage({ type: 'success', text: 'Fee payments generated successfully!' });
//             fetchPayments();
//             fetchStatistics();
//         } catch (error) {
//             setMessage({ type: 'error', text: error.message });
//         } finally {
//             setLoading(false);
//         }
//     };

//     const addFeeComponent = () => {
//         setFormData(prev => ({
//             ...prev,
//             feeComponents: [...prev.feeComponents, { name: '', amount: 0, description: '' }]
//         }));
//     };

//     const updateFeeComponent = (index, field, value) => {
//         setFormData(prev => ({
//             ...prev,
//             feeComponents: prev.feeComponents.map((comp, i) => 
//                 i === index ? { ...comp, [field]: value } : comp
//             )
//         }));
//     };

//     const removeFeeComponent = (index) => {
//         setFormData(prev => ({
//             ...prev,
//             feeComponents: prev.feeComponents.filter((_, i) => i !== index)
//         }));
//     };

//     const resetForm = () => {
//         setFormData({
//             name: '',
//             description: '',
//             department: '',
//             course: '',
//             year: '',
//             semester: '',
//             feeComponents: [{ name: '', amount: 0, description: '' }],
//             dueDate: '',
//             lateFee: 0,
//             lateFeeType: 'fixed',
//             academicYear: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)
//         });
//     };

//     const getStatusColor = (status) => {
//         switch (status) {
//             case 'paid': return 'text-green-600 bg-green-100';
//             case 'unpaid': return 'text-red-600 bg-red-100';
//             case 'partial': return 'text-yellow-600 bg-yellow-100';
//             case 'overdue': return 'text-red-700 bg-red-200';
//             default: return 'text-gray-600 bg-gray-100';
//         }
//     };

//     const getStatusIcon = (status) => {
//         switch (status) {
//             case 'paid': return <CheckCircle size={16} />;
//             case 'unpaid': return <XCircle size={16} />;
//             case 'partial': return <Clock size={16} />;
//             case 'overdue': return <AlertCircle size={16} />;
//             default: return <Clock size={16} />;
//         }
//     };

//     const getFilteredStudents = () => {
//         return students.filter(student => {
//             if (filters.department && student.department?._id !== filters.department) return false;
//             if (filters.course && student.course?._id !== filters.course) return false;
//             if (filters.year && student.year?.toString() !== filters.year) return false;
//             if (filters.semester && student.semester !== filters.semester) return false;
//             return true;
//         });
//     };

//     return (
//         <div className="space-y-6">
//             <div className="flex items-center justify-between">
//                 <div>
//                     <h1 className="text-2xl font-bold text-gray-800">Fee Management</h1>
//                     <p className="text-gray-500 text-sm mt-1">Manage fee structures and student payments</p>
//                 </div>
//             </div>

//             {message.text && (
//                 <div className={`p-4 rounded-lg flex items-center gap-2 ${
//                     message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
//                 }`}>
//                     {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
//                     {message.text}
//                 </div>
//             )}

//             {/* Statistics Cards */}
//             {statistics && (
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">Total Students</p>
//                                 <p className="text-2xl font-bold text-gray-800">{statistics.totalStudents}</p>
//                             </div>
//                             <Users className="text-blue-500" size={24} />
//                         </div>
//                     </div>
//                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">Total Revenue</p>
//                                 <p className="text-2xl font-bold text-green-600">₹{statistics.totalRevenue.toLocaleString()}</p>
//                             </div>
//                             <TrendingUp className="text-green-500" size={24} />
//                         </div>
//                     </div>
//                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">Pending Amount</p>
//                                 <p className="text-2xl font-bold text-red-600">₹{statistics.totalPending.toLocaleString()}</p>
//                             </div>
//                             <AlertCircle className="text-red-500" size={24} />
//                         </div>
//                     </div>
//                     <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">Students Without Fees</p>
//                                 <p className="text-2xl font-bold text-orange-600">{statistics.studentsWithoutFees}</p>
//                             </div>
//                             <XCircle className="text-orange-500" size={24} />
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* Tabs */}
//             <div className="border-b border-gray-200">
//                 <nav className="-mb-px flex space-x-8">
//                     {['structures', 'payments', 'students'].map((tab) => (
//                         <button
//                             key={tab}
//                             onClick={() => setActiveTab(tab)}
//                             className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
//                                 activeTab === tab
//                                     ? 'border-blue-500 text-blue-600'
//                                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                             }`}
//                         >
//                             {tab === 'structures' && 'Fee Structures'}
//                             {tab === 'payments' && 'Payments'}
//                             {tab === 'students' && 'Students'}
//                         </button>
//                     ))}
//                 </nav>
//             </div>

//             {activeTab === 'structures' && (
//                 <div className="space-y-6">
//                     <div className="flex justify-between items-center">
//                         <h2 className="text-lg font-semibold text-gray-800">Fee Structures</h2>
//                         <button
//                             onClick={() => document.getElementById('create-structure-form').classList.remove('hidden')}
//                             className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
//                         >
//                             <Plus size={16} className="inline mr-2" />
//                             Create Structure
//                         </button>
//                 </div>
//                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
//                     <div className="flex items-center justify-between">
//                         <div>
//                             <p className="text-sm text-gray-600">Pending Amount</p>
//                             <p className="text-2xl font-bold text-red-600">₹{statistics.totalPending.toLocaleString()}</p>
//                         </div>
//                         <AlertCircle className="text-red-500" size={24} />
//                     </div>
//                 </div>
//                 <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
//                     <div className="flex items-center justify-between">
//                         <div>
//                             <p className="text-sm text-gray-600">Students Without Fees</p>
//                             <p className="text-2xl font-bold text-orange-600">{statistics.studentsWithoutFees}</p>
//                         </div>
//                         <XCircle className="text-orange-500" size={24} />
//                     </div>
//                 </div>
//             </div>
//         )}

//         {/* Tabs */}
//         <div className="border-b border-gray-200">
//             <nav className="-mb-px flex space-x-8">
//                 {['structures', 'payments', 'students'].map((tab) => (
//                     <button
//                         key={tab}
//                         onClick={() => setActiveTab(tab)}
//                         className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
//                             activeTab === tab
//                                 ? 'border-blue-500 text-blue-600'
//                                 : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                         }`}
//                     >
//                         {tab === 'structures' && 'Fee Structures'}
//                         {tab === 'payments' && 'Payments'}
//                         {tab === 'students' && 'Students'}
//                     </button>
//                 ))}
//             </nav>
//         </div>

//         {activeTab === 'structures' && (
//             <div className="space-y-6">
//                 <div className="flex justify-between items-center">
//                     <h2 className="text-lg font-semibold text-gray-800">Fee Structures</h2>
//                     <button
//                         onClick={() => document.getElementById('create-structure-form').classList.remove('hidden')}
//                         className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
//                     >
//                         <Plus size={16} className="inline mr-2" />
//                         Create Structure
//                     </button>
//                 </div>

//                 {/* Create Form */}
//                 <div id="create-structure-form" className="hidden bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
//                     <h3 className="text-lg font-semibold text-gray-800 mb-4">Create New Fee Structure</h3>
//                     <form onSubmit={handleCreateFeeStructure} className="space-y-4">
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">Structure Name</label>
//                                 <input
//                                     type="text"
//                                     value={formData.name}
//                                     onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
//                                     className="w-full p-2 border border-gray-300 rounded-lg"
//                                     required
//                                 />
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label>
//                                 <input
//                                     type="text"
//                                     value={formData.academicYear}
//                                     onChange={(e) => setFormData(prev => ({ ...prev, academicYear: e.target.value }))}
//                                     className="w-full p-2 border border-gray-300 rounded-lg"
//                                     required
//                                 />
//                             </div>
//                         </div>

//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
//                             <textarea
//                                 value={formData.description}
//                                 onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
//                                 className="w-full p-2 border border-gray-300 rounded-lg"
//                                 rows="2"
//                             />
//                         </div>

//                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
//                                 <select
//                                     value={formData.department}
//                                     onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
//                                     className="w-full p-2 border border-gray-300 rounded-lg"
//                                     required
//                                 >
//                                     <option value="">Select Department</option>
//                                     {departments.map(dept => (
//                                         <option key={dept._id} value={dept._id}>{dept.name}</option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
//                                 <select
//                                     value={formData.course}
//                                     onChange={(e) => setFormData(prev => ({ ...prev, course: e.target.value }))}
//                                     className="w-full p-2 border border-gray-300 rounded-lg"
//                                     required
//                                 >
//                                     <option value="">Select Course</option>
//                                     {courses.filter(course => !formData.department || course.department?._id === formData.department).map(course => (
//                                         <option key={course._id} value={course._id}>{course.name}</option>
//                                     ))}
//                                 </select>
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">Year/Sem</label>
//                                 <div className="flex gap-2">
//                                     <select
//                                         value={formData.year}
//                                         onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
//                                         className="flex-1 p-2 border border-gray-300 rounded-lg"
//                                         required
//                                     >
//                                         <option value="">Year</option>
//                                         {[1, 2, 3, 4].map(year => (
//                                             <option key={year} value={year}>Year {year}</option>
//                                         ))}
//                                     </select>
//                                     <select
//                                         value={formData.semester}
//                                         onChange={(e) => setFormData(prev => ({ ...prev, semester: e.target.value }))}
//                                         className="flex-1 p-2 border border-gray-300 rounded-lg"
//                                         required
//                                     >
//                                         <option value="">Semester</option>
//                                         <option value="1">Semester 1</option>
//                                         <option value="2">Semester 2</option>
//                                     </select>
//                                 </div>
//                             </div>
//                         </div>

//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
//                                 <input
//                                     type="date"
//                                     value={formData.dueDate}
//                                     onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
//                                     className="w-full p-2 border border-gray-300 rounded-lg"
//                                     required
//                                 />
//                             </div>
//                             <div>
//                                 <label className="block text-sm font-medium text-gray-700 mb-1">Late Fee</label>
//                                 <input
//                                     type="number"
//                                     value={formData.lateFee}
//                                     onChange={(e) => setFormData(prev => ({ ...prev, lateFee: parseFloat(e.target.value) || 0 }))}
//                                     className="w-full p-2 border border-gray-300 rounded-lg"
//                                     min="0"
//                                 />
//                             </div>
//                         </div>

//                         <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-2">Fee Components</label>
//                             {formData.feeComponents.map((component, index) => (
//                                 <div key={index} className="flex gap-2 mb-2">
//                                     <input
//                                         type="text"
//                                         placeholder="Component name"
//                                         value={component.name}
//                                         onChange={(e) => updateFeeComponent(index, 'name', e.target.value)}
//                                         className="flex-1 p-2 border border-gray-300 rounded-lg"
//                                         required
//                                     />
//                                     <input
//                                         type="number"
//                                         placeholder="Amount"
//                                         value={component.amount}
//                                         onChange={(e) => updateFeeComponent(index, 'amount', parseFloat(e.target.value) || 0)}
//                                         className="w-24 p-2 border border-gray-300 rounded-lg"
//                                         required
//                                         min="0"
//                                     />
//                                     <input
//                                         type="text"
//                                         placeholder="Description"
//                                         value={component.description}
//                                         onChange={(e) => updateFeeComponent(index, 'description', e.target.value)}
//                                         className="flex-1 p-2 border border-gray-300 rounded-lg"
//                                     />
//                                     <button
//                                         type="button"
//                                         onClick={() => removeFeeComponent(index)}
//                                         className="text-red-600 hover:text-red-800"
//                                     >
//                                         <Trash2 size={20} />
//                                     </button>
//                                 </div>
//                             ))}
//                             <button
//                                 type="button"
//                                 onClick={addFeeComponent}
//                                 className="text-blue-600 hover:text-blue-800 text-sm"
//                             >
//                                 <Plus size={16} className="inline mr-1" />
//                                 Add Component
//                             </button>
//                         </div>

//                         <div className="flex justify-end gap-3">
//                             <button
//                                 type="button"
//                                 onClick={() => document.getElementById('create-structure-form').classList.add('hidden')}
//                                 className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 type="submit"
//                                 disabled={loading}
//                                 className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
//                             >
//                                 {loading ? 'Creating...' : 'Create Structure'}
//                             </button>
//                         </div>
//                     </form>
//                 </div>

//                 {/* Existing Structures */}
//                 <div className="bg-white rounded-xl shadow-sm border border-gray-100">
//                     <div className="overflow-x-auto">
//                         <table className="w-full">
//                             <thead className="bg-gray-50">
//                                 <tr>
//                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
//                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
//                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
//                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Year/Sem</th>
//                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
//                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
//                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
//                                 </tr>
//                             </thead>
//                             <tbody className="divide-y divide-gray-200">
//                                 {feeStructures.map((structure) => (
//                                     <tr key={structure._id} className="hover:bg-gray-50">
//                                         <td className="px-6 py-4 whitespace-nowrap">
//                                             <div>
//                                                 <div className="text-sm font-medium text-gray-900">{structure.name}</div>
//                                                 <div className="text-sm text-gray-500">{structure.academicYear}</div>
//                                             </div>
//                                         </td>
//                                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                                             {structure.department?.name}
//                                         </td>
//                                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                                             {structure.course?.name}
//                                         </td>
//                                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                                             Year {structure.year}, Sem {structure.semester}
//                                         </td>
//                                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                                             ₹{structure.totalAmount.toLocaleString()}
//                                         </td>
//                                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                                             {new Date(structure.dueDate).toLocaleDateString()}
//                                         </td>
//                                         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                                             <button
//                                                 onClick={() => handleGeneratePayments(structure._id)}
//                                                 className="text-green-600 hover:text-green-900 mr-3"
//                                                 title="Generate Payments"
//                                             >
//                                                 <CreditCard size={16} />
//                                             </button>
//                                             <button className="text-blue-600 hover:text-blue-900" title="Edit">
//                                                 <Edit size={16} />
//                                             </button>
//                                         </td>
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>
//                     </div>
//                 </div>
//             </div>
//         )
//         </div>
//     );
// }


// export default FeeManagement;

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../services/api';
import {
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Plus,
  Edit,
  Trash2,
  CreditCard,
  ChevronDown,
  Calendar,
  DollarSign,
  Download
} from 'lucide-react';
import * as XLSX from 'xlsx';

const FeeManagement = () => {
  const { token, user } = useAuth();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState('structures');
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [feeCreationEnabled, setFeeCreationEnabled] = useState(true);

  const [statistics, setStatistics] = useState(null);
  const [feeStructures, setFeeStructures] = useState([]);
  const [payments, setPayments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [degreeTypes, setDegreeTypes] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [matchingStudentsCount, setMatchingStudentsCount] = useState(0);
  const [students, setStudents] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignForm, setAssignForm] = useState({
    studentId: '',
    feeStructureId: '',
    academicYear: '',
    semester: ''
  });

  const [paymentFilters, setPaymentFilters] = useState({
    department: '',
    course: '',
    year: '',
    semester: '',
    status: ''
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    degreeType: '',
    department: [],
    course: [],
    year: [],
    semester: '',
    feeComponents: [{ name: '', amount: 0, description: '' }],
    dueDate: '',
    lateFee: 0,
    academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
  });

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    paymentMethod: 'cash',
    transactionId: '',
    paidBy: '',
    remarks: ''
  });

  /* ---------------- FETCH DATA ---------------- */

  useEffect(() => {
    const fetchAllData = async () => {
      setDataLoading(true);
      try {
        await Promise.all([
          fetchDegreeTypes(),
          fetchDepartments(),
          fetchCourses(),
          fetchStatistics(),
          fetchFeeStructures(),
          fetchPayments(),
          fetchStudents(),
          fetchFeeCreationStatus()
        ]);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setDataLoading(false);
      }
    };

    fetchAllData();
  }, []);

  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'add-structure') {
       setActiveTab('structures');
       setShowForm(true);
    } else if (action === 'assign-fee') {
       setShowAssignModal(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (formData.department && formData.department.length > 0) {
      const filtered = courses.filter(course => {
        const deptId = typeof course.department === 'string'
          ? course.department
          : course.department?._id;
        return formData.department.includes(deptId);
      });
      setFilteredCourses(filtered);
    } else {
      setFilteredCourses(courses);
    }
  }, [formData.department, courses]);

  useEffect(() => {
    const fetchMatchingStudentsCount = async () => {
      if (formData.degreeType && formData.department.length > 0) {
        try {
          const response = await ApiService.post('/admin/students/count', {
            degreeType: formData.degreeType,
            department: formData.department,
            course: formData.course,
            year: formData.year,
            semester: formData.semester
          }, token);
          setMatchingStudentsCount(response.count || 0);
        } catch (error) {
          console.error('Failed to fetch matching students count:', error);
          setMatchingStudentsCount(0);
        }
      } else {
        setMatchingStudentsCount(0);
      }
    };

    fetchMatchingStudentsCount();
  }, [formData.degreeType, formData.department, formData.course, formData.year, formData.semester, token]);

  const fetchDegreeTypes = async () => {
    try {
      const res = await ApiService.getDegreeTypes(token);
      console.log('Degree types response:', res);
      setDegreeTypes(res.data || []);
    } catch (error) {
      console.error('Failed to fetch degree types:', error);
      setMessage({ type: 'error', text: 'Failed to fetch degree types' });
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await ApiService.getDepartments(token);
      console.log('Departments response:', res);
      setDepartments(res.data || []);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
      setMessage({ type: 'error', text: 'Failed to fetch departments' });
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await ApiService.getCourses(token);
      console.log('Courses response:', res);
      setCourses(res.data || []);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      setMessage({ type: 'error', text: 'Failed to fetch courses' });
    }
  };

  const fetchFeeStructures = async () => {
    try {
      const res = await ApiService.get('/fee/structures', token);
      console.log('Fee structures response:', res);
      setFeeStructures(res.feeStructures || []);
    } catch (error) {
      console.error('Failed to fetch fee structures:', error);
      setMessage({ type: 'error', text: 'Failed to fetch fee structures' });
    }
  };

  const fetchStatistics = async () => {
    try {
      const res = await ApiService.get('/fee/statistics', token);
      console.log('Statistics response:', res);
      setStatistics(res.statistics);
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
      setMessage({ type: 'error', text: 'Failed to fetch statistics' });
    }
  };

  const fetchPayments = async () => {
    try {
      const res = await ApiService.get('/fee/payments', token);
      console.log('Payments response:', res);
      setPayments(res.payments || []);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
      setMessage({ type: 'error', text: 'Failed to fetch payments' });
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await ApiService.get('/users/role/Student?limit=1000', token);
      setStudents(res.users || []);
    } catch (error) {
      console.error('Failed to fetch students:', error);
    }
  };

  const fetchFeeCreationStatus = async () => {
    try {
      const res = await ApiService.get('/admin/settings/fee-creation', token);
      setFeeCreationEnabled(res.enabled);
    } catch (error) {
      console.error('Failed to fetch fee creation status:', error);
    }
  };

  const handleToggleFeeCreation = async () => {
    try {
      setLoading(true);
      const res = await ApiService.put('/admin/settings/fee-creation', { enabled: !feeCreationEnabled }, token);
      setFeeCreationEnabled(res.enabled);
      setMessage({ type: 'success', text: res.message });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- FORM HANDLERS ---------------- */

  const addFeeComponent = () => {
    setFormData(prev => ({
      ...prev,
      feeComponents: [...prev.feeComponents, { name: '', amount: 0, description: '' }]
    }));
  };

  const updateFeeComponent = (i, field, value) => {
    const updated = [...formData.feeComponents];
    updated[i][field] = value;
    setFormData({ ...formData, feeComponents: updated });
  };

  const removeFeeComponent = (index) => {
    const newComponents = formData.feeComponents.filter((_, i) => i !== index);
    setFormData({ ...formData, feeComponents: newComponents });
  };
  const handleCreateFeeStructure = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const dataToSend = {
        ...formData,
        feeComponents: formData.feeComponents.map(c => ({
          ...c,
          amount: Number(c.amount)
        }))
      };

      if (editingId) {
        await ApiService.put(`/fee/structure/${editingId}`, dataToSend, token);
        setMessage({ type: 'success', text: 'Fee structure updated successfully' });
      } else {
        await ApiService.post('/fee/structure', dataToSend, token);
        setMessage({ type: 'success', text: 'Fee structure created successfully' });
      }

      setShowForm(false);
      resetForm();
      fetchFeeStructures();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (structure) => {
    setEditingId(structure._id);
    setFormData({
      name: structure.name || '',
      description: structure.description || '',
      degreeType: (structure.degreeType && structure.degreeType._id) ? structure.degreeType._id : (structure.degreeType || ''),
      department: structure.department ? structure.department.map(d => d._id || d) : [],
      course: structure.course ? structure.course.map(c => c._id || c) : [],
      year: structure.year || [],
      semester: structure.semester || '',
      feeComponents: structure.feeComponents && structure.feeComponents.length > 0 ? structure.feeComponents : [{ name: '', amount: 0, description: '' }],
      dueDate: structure.dueDate ? new Date(structure.dueDate).toISOString().split('T')[0] : '',
      lateFee: structure.lateFee || 0,
      academicYear: structure.academicYear || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteFeeStructure = async (id) => {
    if (!window.confirm('Are you sure you want to delete this fee structure? This will only hide it from new assignments.')) return;
    try {
      setLoading(true);
      await ApiService.delete(`/fee/structure/${id}`, token);
      setMessage({ type: 'success', text: 'Fee structure deleted successfully' });
      fetchFeeStructures();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleAssignFee = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await ApiService.post('/fee/assign-fee', assignForm, token);
      setMessage({ type: 'success', text: 'Fee assigned to student successfully!' });
      setShowAssignModal(false);
      fetchPayments();
      fetchStatistics();
      setAssignForm({ studentId: '', feeStructureId: '', academicYear: '', semester: '' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePayments = async (id) => {
    if (!window.confirm('Generate payments for all students?')) return;
    try {
      await ApiService.post('/fee/generate-payments', { feeStructureId: id }, token);
      setMessage({ type: 'success', text: 'Payments generated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      degreeType: '',
      department: [],
      course: [],
      year: [],
      semester: '',
      feeComponents: [{ name: '', amount: 0, description: '' }],
      dueDate: '',
      lateFee: 0,
      academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`
    });
  };

  const filteredPayments = payments.filter(payment => {
    const fs = payment.feeStructure || {};
    
    const matchDept = !paymentFilters.department || 
      (fs.department && (
        Array.isArray(fs.department) 
          ? fs.department.some(d => (d._id || d).toString() === paymentFilters.department) 
          : (fs.department._id || fs.department).toString() === paymentFilters.department
      ));

    // Ensure accurate matching for course references (often raw array of ObjectIds)
    const matchCourse = !paymentFilters.course || 
      (fs.course && (
        Array.isArray(fs.course) 
          ? fs.course.some(c => (c._id || c).toString() === paymentFilters.course) 
          : (fs.course._id || fs.course).toString() === paymentFilters.course
      ));
      
    const matchYear = !paymentFilters.year || 
      (fs.year && (
        Array.isArray(fs.year) 
          ? fs.year.some(y => y.toString() === paymentFilters.year) 
          : fs.year.toString() === paymentFilters.year
      ));
      
    const matchSemester = !paymentFilters.semester || 
      (fs.semester && fs.semester.toString().replace(/Semester\s+/i, '').trim() === paymentFilters.semester);
      
    const matchStatus = !paymentFilters.status || (payment.paymentStatus?.toLowerCase() === paymentFilters.status.toLowerCase());

    return matchDept && matchCourse && matchYear && matchSemester && matchStatus;
  });

  const handleDownloadExcel = () => {
    if (filteredPayments.length === 0) {
      setMessage({ type: 'error', text: 'No data to download' });
      return;
    }

    const exportData = filteredPayments.map(p => {
      let courseText = 'N/A';
      if (p.feeStructure?.course) {
        if (Array.isArray(p.feeStructure.course)) {
          courseText = p.feeStructure.course.map(cId => {
            const matched = courses.find(c => c._id === (cId._id || cId).toString());
            return matched ? matched.name : (cId.name || cId.toString());
          }).join(', ');
        } else {
          const cId = p.feeStructure.course;
          const matched = courses.find(c => c._id === (cId._id || cId).toString());
          courseText = matched ? matched.name : (cId.name || cId.toString());
        }
      }

      return {
        'Student Name': p.student?.name || 'Unknown',
        'Student Email': p.student?.email || 'N/A',
        'Fee Structure': p.feeStructure?.name || 'N/A',
        'Course': courseText,
        'Year': Array.isArray(p.feeStructure?.year) ? p.feeStructure.year.join(', ') : (p.feeStructure?.year || 'N/A'),
        'Semester': p.feeStructure?.semester || 'N/A',
        'Total Amount': p.totalAmount || 0,
        'Balance amount': p.balanceAmount || 0,
        'Status': p.paymentStatus?.toUpperCase() || 'UNKNOWN'
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Fee Details');
    XLSX.writeFile(workbook, 'Student_Fee_Details.xlsx');
  };

  const handleForwardToHOD = async () => {
    if (filteredPayments.length === 0) {
      setMessage({ type: 'error', text: 'No data to forward' });
      return;
    }
    
    // Check if Department is strictly selected to map directly to that exact HOD
    // Note: If no department filter exists, the backend logic handles generic sharing
    
    const reportTitle = window.prompt("Enter a title for this Fee Report:", `Fee Report - ${new Date().toLocaleDateString()}`);
    if (!reportTitle) return;

    const exportData = filteredPayments.map(p => {
      let courseText = 'N/A';
      if (p.feeStructure?.course) {
        if (Array.isArray(p.feeStructure.course)) {
          courseText = p.feeStructure.course.map(cId => {
            const matched = courses.find(c => c._id === (cId._id || cId).toString());
            return matched ? matched.name : (cId.name || cId.toString());
          }).join(', ');
        } else {
          const cId = p.feeStructure.course;
          const matched = courses.find(c => c._id === (cId._id || cId).toString());
          courseText = matched ? matched.name : (cId.name || cId.toString());
        }
      }
      return {
        studentName: p.student?.name || 'Unknown',
        studentEmail: p.student?.email || 'N/A',
        studentId: p.student?.studentId || 'N/A',
        course: courseText,
        year: Array.isArray(p.feeStructure?.year) ? p.feeStructure.year.join(', ') : (p.feeStructure?.year || 'N/A'),
        semester: p.feeStructure?.semester || 'N/A',
        totalAmount: p.totalAmount || 0,
        balanceAmount: p.balanceAmount || 0,
        status: p.paymentStatus?.toUpperCase() || 'UNKNOWN'
      };
    });

    try {
      setLoading(true);
      await ApiService.post('/fee/reports/forward-to-hod', {
        title: reportTitle,
        department: paymentFilters.department || null,
        course: paymentFilters.course || null,
        year: paymentFilters.year || null,
        semester: paymentFilters.semester || null,
        status: paymentFilters.status || 'All',
        reportData: exportData
      }, token);
      setMessage({ type: 'success', text: 'Report forwarded to HOD(s) successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- JSX ---------------- */

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <DollarSign className="text-blue-600" size={32} />
                Fee Management
              </h1>
              <p className="text-gray-500 text-sm mt-2">View categorized student fee lists</p>
            </div>
            <div className="flex items-center gap-4">
               {user?.role === 'Accounts' && (
                 <>
                  <button
                    onClick={() => {
                      setActiveTab('structures');
                      setShowForm(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition shadow-sm"
                  >
                    <Plus size={16} />
                    Add New Fee Structure
                  </button>
                  <button
                    onClick={() => setShowAssignModal(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition shadow-sm"
                  >
                    <Plus size={16} />
                    Assign Fee to Student
                  </button>
                 </>
               )}
            </div>
          </div>
        </div>

        {/* LOADING INDICATOR */}
        {dataLoading && (
          <div className="bg-white rounded-xl shadow-sm p-12 border border-gray-100 text-center">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600 font-medium">Loading fee management data...</p>
            </div>
          </div>
        )}

        {/* MAIN CONTENT */}
        {!dataLoading && (
          <>
            {/* MESSAGE */}
            {message.text && (
              <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'
                }`}>
                {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                <span className="font-medium">{message.text}</span>
              </div>
            )}

            {/* STATISTICS */}
            {statistics && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                <StatCard title="Total Students" value={statistics.totalStudents} icon={<Users className="text-blue-500" size={24} />} color="blue" />
                <StatCard title="Total Revenue" value={`₹${statistics.totalRevenue.toLocaleString()}`} icon={<TrendingUp className="text-green-500" size={24} />} color="green" />
                <StatCard title="Pending Amount" value={`₹${statistics.totalPending.toLocaleString()}`} icon={<AlertCircle className="text-red-500" size={24} />} color="red" />
                <StatCard title="Students Paid" value={statistics.paymentStats?.find(s => s._id === 'paid')?.count || 0} icon={<CheckCircle className="text-emerald-500" size={24} />} color="green" />
                <StatCard title="Students Unpaid" value={statistics.paymentStats?.filter(s => s._id !== 'paid').reduce((sum, s) => sum + s.count, 0) || 0} icon={<XCircle className="text-rose-500" size={24} />} color="red" />
                <StatCard title="No Fees Assigned" value={statistics.studentsWithoutFees} icon={<AlertCircle className="text-orange-500" size={24} />} color="orange" />
              </div>
            )}

            {/* TABS */}
            <div className="border-b border-gray-200 mt-6 mb-6">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('structures')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'structures'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  Fee Structures
                </button>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'analytics'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  Fee Analytics
                </button>
                <button
                  onClick={() => setActiveTab('payments')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'payments'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  Student Fee Payments
                </button>
              </nav>
            </div>

            {/* FEE FORM */}
            {showForm && activeTab === 'structures' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-800">{editingId ? 'Edit Fee Structure' : 'Create New Fee Structure'}</h2>
                  <button
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                    }}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XCircle size={24} />
                  </button>
                </div>

                <form onSubmit={handleCreateFeeStructure} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Structure Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="e.g., B.Tech First Year Fees"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Academic Year</label>
                      <input
                        type="text"
                        value={formData.academicYear}
                        onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      rows="3"
                      placeholder="Optional description of the fee structure"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Degree Type</label>
                      <div className="relative">
                        <select
                          value={formData.degreeType}
                          onChange={(e) => setFormData({ ...formData, degreeType: e.target.value, department: [], course: [] })}
                          className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none bg-white"
                          required
                        >
                          <option value="">Select Degree Type</option>
                          {degreeTypes.map(degree => (
                            <option key={degree._id} value={degree._id}>{degree.name}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                      </div>
                    </div>

                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Departments</label>
                      <div className="border border-gray-300 rounded-lg p-2 max-h-40 overflow-y-auto bg-white">
                        {departments.map(dept => (
                          <label key={dept._id} className="flex items-center gap-2 px-2 py-1 hover:bg-gray-50 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.department.includes(dept._id)}
                              onChange={(e) => {
                                const newDepts = e.target.checked
                                  ? [...formData.department, dept._id]
                                  : formData.department.filter(id => id !== dept._id);
                                setFormData({ ...formData, department: newDepts, course: [] });
                              }}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">{dept.name}</span>
                          </label>
                        ))}
                        {departments.length === 0 && <p className="text-xs text-gray-500 p-2">No departments available</p>}
                      </div>
                    </div>

                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Courses</label>
                      <div className="border border-gray-300 rounded-lg p-2 max-h-40 overflow-y-auto bg-white">
                        {filteredCourses.map(course => (
                          <label key={course._id} className="flex items-center gap-2 px-2 py-1 hover:bg-gray-50 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.course.includes(course._id)}
                              onChange={(e) => {
                                const newCourses = e.target.checked
                                  ? [...formData.course, course._id]
                                  : formData.course.filter(id => id !== course._id);
                                setFormData({ ...formData, course: newCourses });
                              }}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">{course.name}</span>
                          </label>
                        ))}
                        {filteredCourses.length === 0 && <p className="text-xs text-gray-500 p-2">Select department(s) first</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Years & Semester</label>
                      <div className="flex flex-col gap-3">
                        <div className="border border-gray-300 rounded-lg p-2 max-h-24 overflow-y-auto bg-white">
                          {[1, 2, 3, 4].map(year => (
                            <label key={year} className="flex items-center gap-2 px-2 py-1 hover:bg-gray-50 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.year.includes(year)}
                                onChange={(e) => {
                                  const newYears = e.target.checked
                                    ? [...formData.year, year]
                                    : formData.year.filter(y => y !== year);
                                  setFormData({ ...formData, year: newYears });
                                }}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="text-sm text-gray-700">Year {year}</span>
                            </label>
                          ))}
                        </div>
                        <select
                          value={formData.semester}
                          onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium"
                          required
                        >
                          <option value="">Select Semester</option>
                          <option value="1">Semester 1</option>
                          <option value="2">Semester 2</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Matching Students Info */}
                  {formData.degreeType && formData.department && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-semibold text-blue-800">Matching Students</h4>
                          <p className="text-xs text-blue-600 mt-1">
                            This fee structure will apply to {matchingStudentsCount} student{matchingStudentsCount !== 1 ? 's' : ''}
                            {(!formData.course || !formData.year || !formData.semester) && ` matching the current filters`}
                          </p>
                        </div>
                        <div className="text-2xl font-bold text-blue-800">
                          {matchingStudentsCount}
                        </div>
                      </div>
                      {matchingStudentsCount === 0 && formData.course && formData.year && formData.semester && (
                        <p className="text-xs text-orange-600 mt-2">
                          ⚠️ No students match this specific academic combination.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date</label>
                      <input
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Late Fee</label>
                      <input
                        type="number"
                        value={formData.lateFee}
                        onChange={(e) => setFormData({ ...formData, lateFee: parseFloat(e.target.value) || 0 })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        min="0"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <label className="text-sm font-semibold text-gray-700">Fee Components</label>
                      <button
                        type="button"
                        onClick={addFeeComponent}
                        className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1 transition-colors"
                      >
                        <Plus size={16} />
                        Add Component
                      </button>
                    </div>
                    <div className="space-y-3">
                      {formData.feeComponents.map((component, i) => (
                        <div key={i} className="flex gap-3 items-center">
                          <input
                            type="text"
                            placeholder="Component name"
                            value={component.name}
                            onChange={(e) => updateFeeComponent(i, 'name', e.target.value)}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            required
                          />
                          <input
                            type="number"
                            placeholder="Amount"
                            value={component.amount}
                            onChange={(e) => updateFeeComponent(i, 'amount', parseFloat(e.target.value) || 0)}
                            className="w-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            required
                            min="0"
                          />
                          <input
                            type="text"
                            placeholder="Description (optional)"
                            value={component.description}
                            onChange={(e) => updateFeeComponent(i, 'description', e.target.value)}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                          />
                          {formData.feeComponents.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeFeeComponent(i)}
                              className="text-red-500 hover:text-red-700 transition-colors p-2"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        resetForm();
                      }}
                      className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 transition-all duration-200 font-medium shadow-lg"
                    >
                      {loading ? (editingId ? 'Updating...' : 'Creating...') : (editingId ? 'Update Fee Structure' : 'Create Fee Structure')}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* FEE ANALYTICS */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                {/* Department-wise Stats */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-slate-50">
                    <h2 className="text-xl font-bold text-slate-800">Fee Collection by Department</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50/50">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Department</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Total Paid</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Total Pending</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Paid (Count)</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Unpaid/Partial</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {statistics.departmentStats?.map((dept, idx) => {
                          const paidStat = dept.stats?.find(s => s.status === 'paid') || { count: 0 };
                          const unpaidCount = dept.stats?.filter(s => s.status !== 'paid').reduce((sum, s) => sum + s.count, 0) || 0;

                          return (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-700">{dept._id.deptName}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">₹{dept.totalPaid.toLocaleString()}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-rose-600">₹{dept.totalPending.toLocaleString()}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{paidStat.count} Students</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{unpaidCount} Students</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Year-wise Stats */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-slate-50">
                    <h2 className="text-xl font-bold text-slate-800">Fee Collection by Year</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50/50">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Year</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Paid Students</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Students</th>
                          <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Amount Collected</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {statistics.yearStats?.map((year, idx) => {
                          const paidStat = year.stats?.find(s => s.status === 'paid') || { count: 0 };
                          const pendingCount = year.stats?.filter(s => s.status !== 'paid').reduce((sum, s) => sum + s.count, 0) || 0;

                          return (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-700">Year {year._id}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{paidStat.count}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{pendingCount}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">₹{year.totalPaid.toLocaleString()}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* FEE STRUCTURES TABLE */}
            {activeTab === 'structures' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-800">Existing Fee Structures</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Degree Type</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Course</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Year/Sem</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Total Amount</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {feeStructures.map((structure) => (
                        <tr key={structure._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm font-semibold text-gray-900">{structure.name}</div>
                              <div className="text-sm text-gray-500">{structure.academicYear}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {structure.degreeType?.name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {Array.isArray(structure.department) 
                              ? structure.department.map(d => d.name).join(', ') 
                              : (structure.department?.name || 'N/A')}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {Array.isArray(structure.course) 
                              ? structure.course.map(cId => {
                                  const cObj = courses.find(c => c._id === (cId._id || cId).toString());
                                  return cObj ? cObj.name : (cId.name || 'Unknown');
                                }).join(', ') 
                              : (structure.course?.name || 'N/A')}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {Array.isArray(structure.year) ? structure.year.join(', ') : structure.year}, Sem {structure.semester}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                            ₹{structure.totalAmount?.toLocaleString() || '0'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {structure.dueDate ? new Date(structure.dueDate).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium">
                            <div className="flex gap-2">
                              {(user?.role === 'SuperAdmin' || feeCreationEnabled) && (
                                <>
                                  <button onClick={() => handleDeleteFeeStructure(structure._id)} className="text-red-500 hover:text-red-700 transition-colors p-1" title="Delete">
                                    <Trash2 size={18} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {feeStructures.length === 0 && (
                        <tr>
                          <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                            <div className="flex flex-col items-center">
                              <DollarSign className="text-gray-300 mb-3" size={48} />
                              <p className="text-lg font-medium">No fee structures found</p>
                              <p className="text-sm mt-1">Click "Add New Fee Structure" to create your first fee structure</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* FEE PAYMENTS TABLE */}
            {activeTab === 'payments' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                  <h2 className="text-xl font-bold text-gray-800">Student Fee Payments</h2>
                  <div className="flex gap-3">
                    <button
                      onClick={handleForwardToHOD}
                      disabled={loading || filteredPayments.length === 0}
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition shadow-sm disabled:opacity-50"
                    >
                      Forward to HODs
                    </button>
                    <button
                      onClick={handleDownloadExcel}
                      className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition shadow-sm"
                    >
                      <Download size={16} />
                      Download Excel
                    </button>
                  </div>
                </div>
                
                {/* Filters */}
                <div className="p-4 border-b border-gray-100 bg-white grid grid-cols-1 md:grid-cols-5 gap-4 shadow-sm">
                   <select 
                      className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={paymentFilters.department}
                      onChange={(e) => setPaymentFilters({...paymentFilters, department: e.target.value})}
                   >
                      <option value="">All Departments</option>
                      {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                   </select>

                   <select 
                      className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={paymentFilters.course}
                      onChange={(e) => setPaymentFilters({...paymentFilters, course: e.target.value})}
                   >
                      <option value="">All Courses</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                   </select>

                   <select 
                      className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={paymentFilters.year}
                      onChange={(e) => setPaymentFilters({...paymentFilters, year: e.target.value})}
                   >
                      <option value="">All Years</option>
                      <option value="1">Year 1</option>
                      <option value="2">Year 2</option>
                      <option value="3">Year 3</option>
                      <option value="4">Year 4</option>
                   </select>

                   <select 
                      className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={paymentFilters.semester}
                      onChange={(e) => setPaymentFilters({...paymentFilters, semester: e.target.value})}
                   >
                      <option value="">All Semesters</option>
                      <option value="1">Semester 1</option>
                      <option value="2">Semester 2</option>
                   </select>

                   <select 
                      className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      value={paymentFilters.status}
                      onChange={(e) => setPaymentFilters({...paymentFilters, status: e.target.value})}
                   >
                      <option value="">All Statuses</option>
                      <option value="paid">Paid</option>
                      <option value="unpaid">Unpaid</option>
                      <option value="partial">Partial</option>
                      <option value="overdue">Overdue</option>
                   </select>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Student Info</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Fee Structure</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Year/Sem</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Total / Balance</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredPayments.map((payment) => (
                        <tr key={payment._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold text-gray-900">{payment.student?.name || 'Unknown'}</div>
                            <div className="text-sm text-gray-500">{payment.student?.email}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {payment.feeStructure?.name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {payment.academicYear} | Sem {payment.semester}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                            <div className="text-blue-600">Total: ₹{payment.totalAmount?.toLocaleString() || '0'}</div>
                            <div className="text-red-500">Bal: ₹{payment.balanceAmount?.toLocaleString() || '0'}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${payment.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' :
                              payment.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-700' :
                                payment.paymentStatus === 'overdue' ? 'bg-red-100 text-red-700' :
                                  'bg-gray-100 text-gray-700'
                              }`}>
                              {payment.paymentStatus?.toUpperCase() || 'UNPAID'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium">
                            {payment.paymentStatus !== 'paid' && (
                              <button
                                onClick={() => handleOpenPaymentModal(payment)}
                                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:from-blue-700 hover:to-blue-800 transition-all shadow-sm"
                              >
                                Collect
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredPayments.length === 0 && (
                        <tr>
                          <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                            <div className="flex flex-col items-center">
                              <AlertCircle className="text-gray-300 mb-3" size={48} />
                              <p className="text-lg font-medium">No fee payments found for matching filters.</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* PAYMENT MODAL */}
        {showPaymentModal && selectedPayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">Collect Payment</h2>
                <button onClick={() => setShowPaymentModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <XCircle size={24} />
                </button>
              </div>
              <div className="p-6">
                <div className="bg-blue-50 text-blue-800 p-4 rounded-lg mb-6 text-sm">
                  <p><strong>Student:</strong> {selectedPayment.student?.name}</p>
                  <p><strong>Fee:</strong> {selectedPayment.feeStructure?.name}</p>
                  <p><strong>Balance Due:</strong> ₹{selectedPayment.balanceAmount}</p>
                </div>

                <form onSubmit={handleProcessPayment} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Amount to Collect (₹)</label>
                    <input
                      type="number"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="1"
                      max={selectedPayment.balanceAmount}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Payment Method</label>
                    <select
                      value={paymentForm.paymentMethod}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                      <option value="cash">Cash</option>
                      <option value="online">Online Transfer / UPI</option>
                      <option value="cheque">Cheque</option>
                      <option value="dd">Demand Draft</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {paymentForm.paymentMethod !== 'cash' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Transaction ID / Ref No</label>
                      <input
                        type="text"
                        value={paymentForm.transactionId}
                        onChange={(e) => setPaymentForm({ ...paymentForm, transactionId: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Paid By (Name)</label>
                    <input
                      type="text"
                      value={paymentForm.paidBy}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paidBy: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="E.g., John Doe (Father)"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Remarks (Optional)</label>
                    <textarea
                      value={paymentForm.remarks}
                      onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows="2"
                    ></textarea>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => setShowPaymentModal(false)} className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium">Cancel</button>
                    <button type="submit" disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50">
                      {loading ? 'Processing...' : 'Collect Payment'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ASSIGN FEE MODAL */}
        {showAssignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">Assign Fee to Student</h2>
                <button onClick={() => setShowAssignModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <XCircle size={24} />
                </button>
              </div>
              <div className="p-6">
                <form onSubmit={handleAssignFee} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Select Student</label>
                    <select
                      value={assignForm.studentId}
                      onChange={(e) => setAssignForm({ ...assignForm, studentId: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                      required
                    >
                      <option value="">-- Choose a Student --</option>
                      {students.map(s => (
                        <option key={s._id} value={s._id}>{s.name} ({s.email})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Select Fee Structure</label>
                    <select
                      value={assignForm.feeStructureId}
                      onChange={(e) => setAssignForm({ ...assignForm, feeStructureId: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white"
                      required
                    >
                      <option value="">-- Choose a Fee Structure --</option>
                      {feeStructures.map(f => (
                        <option key={f._id} value={f._id}>{f.name} (Year {f.year}, Sem {f.semester})</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => setShowAssignModal(false)} className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium">Cancel</button>
                    <button type="submit" disabled={loading} className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">
                      {loading ? 'Assigning...' : 'Assign Fee'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

/* ---------- SMALL COMPONENT ---------- */
const StatCard = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    red: 'bg-red-50 border-red-200',
    orange: 'bg-orange-50 border-orange-200'
  };

  return (
    <div className={`p-6 rounded-xl border ${colorClasses[color]} hover:shadow-md transition-shadow duration-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
        </div>
        <div className="p-3 bg-white rounded-lg">
          {icon}
        </div>
      </div>
    </div>
  );
};


export default FeeManagement;
