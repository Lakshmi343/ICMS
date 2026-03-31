const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {

  // Consolidated Universal HTTP methods
  static async get(endpoint, token) {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, { headers });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `GET request to ${endpoint} failed`);
    }
    return response.json();
  }

  static async post(endpoint, data, token) {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `POST request to ${endpoint} failed`);
    }
    return response.json();
  }

  static async put(endpoint, data, token) {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `PUT request to ${endpoint} failed`);
    }
    return response.json();
  }

  static async delete(endpoint, token) {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || `DELETE request to ${endpoint} failed`);
    }
    return response.json();
  }

  static async getHODAcademicProgress(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/hod/academic-monitoring?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to fetch academic progress');
    }
    return response.json();
  }

  static async getHODTasks(token) {
    const response = await fetch(`${API_BASE_URL}/hod/tasks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch tasks');
    return response.json();
  }

  static async getHODDashboardStats(token) {
    const response = await fetch(`${API_BASE_URL}/hod/dashboard-stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch HOD stats');
    return response.json();
  }

  static async assignHODTask(token, data) {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description || '');
    formData.append('dueDate', data.dueDate);
    
    // Handle multiple assignees
    if (data.assignedTo) {
      if (Array.isArray(data.assignedTo)) {
        data.assignedTo.forEach(id => {
          if (id) formData.append('assignedTo', id);
        });
      } else {
        formData.append('assignedTo', data.assignedTo);
      }
    }

    if (data.file) {
      formData.append('file', data.file);
    }

    const response = await fetch(`${API_BASE_URL}/hod/tasks`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to assign task');
    }
    return response.json();
  }

  static async updateHODTaskStatus(token, taskId, data) {
    const response = await fetch(`${API_BASE_URL}/hod/tasks/${taskId}/status`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to update task status');
    return response.json();
  }

  static async getHODDeptUsers(token) {
    const response = await fetch(`${API_BASE_URL}/hod/dept-users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch department users');
    return response.json();
  }

  static async createAdmin(adminData) {
    const response = await fetch(`${API_BASE_URL}/admin/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(adminData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create admin');
    }

    return response.json();
  }

  // Authentication endpoints
  static async adminLogin(credentials) {
    const response = await fetch(`${API_BASE_URL}/auth/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    return response.json();
  }

  static async userLogin(credentials) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    return response.json();
  }

  static async getCurrentUser(token) {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get user info');
    }

    return response.json();
  }

  static async updateMyProfile(token, userData) {
    const response = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update profile');
    }

    return response.json();
  }


  static async getUsers(token, filters = {}) {
    // Filter out undefined or null values
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v != null && v !== 'undefined' && v !== '')
    );
    const params = new URLSearchParams(cleanFilters);
    const response = await fetch(`${API_BASE_URL}/users?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }

    return response.json();
  }

  // Public endpoint to get all users (no authentication required)
  static async getAllUsersPublic() {
    const response = await fetch(`${API_BASE_URL}/users/all`);

    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }

    return response.json();
  }

  static async createUser(token, userData) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create user');
    }

    return response.json();
  }

  static async updateUser(token, userId, userData) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update user');
    }

    return response.json();
  }

  static async updateUserStatus(token, userId, status) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update user status');
    }

    return response.json();
  }

  static async updateStudentProfileWithDocs(token, formData) {
    const response = await fetch(`${API_BASE_URL}/users/update-profile`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update student profile');
    }

    return response.json();
  }

  static async verifyStudentProfile(token, userId, status, comments) {
    const response = await fetch(`${API_BASE_URL}/users/verify-profile/${userId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status, comments })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to verify profile');
    }

    return response.json();
  }

  static async deleteUser(token, userId) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete user');
    }

    return response.json();
  }

  static async getUser(token, userId) {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user');
    }

    return response.json();
  }

  static async getDepartmentTeachers(token) {
    const response = await fetch(`${API_BASE_URL}/users/department-teachers`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch department teachers');
    }

    return response.json();
  }

  static async assignSubjectsToTeacher(token, teacherId, subjects) {
    const response = await fetch(`${API_BASE_URL}/users/assign-subjects/${teacherId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ subjects }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to assign subjects');
    }

    return response.json();
  }

  // Admin dashboard endpoint
  static async getDashboardStats(token) {
    const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch dashboard stats');
    }

    return response.json();
  }

  static async getReportsAnalytics(token) {
    const response = await fetch(`${API_BASE_URL}/admin/reports`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch reports and analytics data');
    }

    return response.json();
  }

  static async getFeeStructures(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/fee/structures?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch fee structures');
    return response.json();
  }

  static async getMyFees(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/fee/my-fees?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch fees');
    return response.json();
  }

  static async getStudentNotes(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/notes/student?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to fetch study notes');
    }
    return response.json();
  }

  static getDownloadNoteUrl(noteId) {
    return `${API_BASE_URL}/notes/${noteId}/download`;
  }

  // Academic Structure Endpoints
  static async getDepartments(token) {
    const response = await fetch(`${API_BASE_URL}/academic/departments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch departments');
    return response.json();
  }

  static async createDepartment(token, data) {
    const response = await fetch(`${API_BASE_URL}/academic/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to create department');
    }
    return response.json();
  }

  static async getDegreeTypes(token) {
    const response = await fetch(`${API_BASE_URL}/academic/degrees`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch degree types');
    return response.json();
  }

  static async createDegreeType(token, data) {
    const response = await fetch(`${API_BASE_URL}/academic/degrees`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to create degree type');
    }
    return response.json();
  }

  static async getCourses(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/academic/courses?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch courses');
    return response.json();
  }

  static async createCourse(token, data) {
    const response = await fetch(`${API_BASE_URL}/academic/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to create course');
    }
    return response.json();
  }

  static async getSubjects(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/academic/subjects?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch subjects');
    return response.json();
  }

  static async createSubject(token, data) {
    const response = await fetch(`${API_BASE_URL}/academic/subjects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to create subject');
    }
    return response.json();
  }

  static async createSubjectsBulk(token, data) {
    const response = await fetch(`${API_BASE_URL}/academic/subjects/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to create subjects in bulk');
    }
    return response.json();
  }

  static async updateSubject(token, id, data) {
    const response = await fetch(`${API_BASE_URL}/academic/subjects/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to update subject');
    }
    return response.json();
  }

  static async deleteSubject(token, id) {
    const response = await fetch(`${API_BASE_URL}/academic/subjects/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to delete subject');
    }
    return response.json();
  }

  // Study Notes Endpoints
  static async uploadNote(token, formData) {
    const response = await fetch(`${API_BASE_URL}/notes/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
        // Don't set Content-Type for FormData, browser will set it with boundary
      },
      body: formData
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to upload note');
    }
    return response.json();
  }

  static async getNotes(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/notes?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch notes');
    return response.json();
  }

  static async getMyNotes(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/notes/my-notes?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch your notes');
    return response.json();
  }

  static async getStudentNotes(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/notes/student?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch student notes');
    return response.json();
  }

  static async getNote(token, noteId) {
    const response = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch note');
    return response.json();
  }

  static async updateNote(token, noteId, data) {
    const response = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to update note');
    }
    return response.json();
  }

  static async deleteNote(token, noteId) {
    const response = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to delete note');
    }
    return response.json();
  }

  static getDownloadNoteUrl(noteId) {
    return `${API_BASE_URL}/notes/${noteId}/download`;
  }

  // Fees Endpoints
  static async getMyFees(token, queries = {}) {
    const params = new URLSearchParams(queries);
    const response = await fetch(`${API_BASE_URL}/fee/my-fees?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to fetch fee details');
    }
    return response.json();
  }

  static async getStudentTimetable(token, queries = {}) {
    const params = new URLSearchParams(queries);
    const response = await fetch(`${API_BASE_URL}/teacher/student/timetable?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Failed to fetch timetable');
    }
    return response.json();
  }

  static async payFeeOnline(token, data) {
    const response = await fetch(`${API_BASE_URL}/fee/pay-online`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Payment failed');
    }
    return response.json();
  }

  // Redundant generic methods removed. Use the unified ones at the top.
  // ======================== TEACHER MODULE ========================

  // Assignments
  static async createAssignment(token, data) {
    const response = await fetch(`${API_BASE_URL}/teacher/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to create assignment'); }
    return response.json();
  }

  static async getTeacherAssignments(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/teacher/assignments?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch assignments');
    return response.json();
  }

  static async getAssignmentById(token, id) {
    const response = await fetch(`${API_BASE_URL}/teacher/assignments/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch assignment');
    return response.json();
  }

  static async updateAssignment(token, id, data) {
    const response = await fetch(`${API_BASE_URL}/teacher/assignments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to update assignment'); }
    return response.json();
  }

  static async deleteAssignment(token, id) {
    const response = await fetch(`${API_BASE_URL}/teacher/assignments/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to delete assignment');
    return response.json();
  }

  static async gradeSubmission(token, assignmentId, studentId, data) {
    const response = await fetch(`${API_BASE_URL}/teacher/assignments/${assignmentId}/grade/${studentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to grade submission'); }
    return response.json();
  }

  static async teacherSubmitAssignmentForStudent(token, assignmentId, studentId, data) {
    const response = await fetch(`${API_BASE_URL}/teacher/assignments/${assignmentId}/submit/${studentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to submit assignment'); }
    return response.json();
  }
  static async markAttendance(token, data) {
    const response = await fetch(`${API_BASE_URL}/teacher/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to mark attendance'); }
    return response.json();
  }

  static async getAttendanceRecords(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/teacher/attendance?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch attendance records');
    return response.json();
  }

  static async getStudentAttendanceSummary(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/teacher/attendance/student-summary?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch student attendance summary');
    return response.json();
  }

  static async getDayOverview(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/attendance/day-overview?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch day overview');
    return response.json();
  }

  static async getClassStudents(token, filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_BASE_URL}/teacher/class-students?${params}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch class students');
    return response.json();
  }

  // Internal Marks
  static async enterInternalMarks(token, data) {
    const response = await fetch(`${API_BASE_URL}/teacher/internal-marks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to enter marks'); }
    return response.json();
  }

  // Teacher Notifications
  static async sendTeacherNotification(token, data) {
    const response = await fetch(`${API_BASE_URL}/teacher/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to send notification'); }
    return response.json();
  }

  static async getTeacherNotifications(token) {
    const response = await fetch(`${API_BASE_URL}/teacher/notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch notifications');
    return response.json();
  }

  static async deleteTeacherNotification(token, id) {
    const response = await fetch(`${API_BASE_URL}/teacher/notifications/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to delete notification');
    return response.json();
  }

  // Teacher Analytics
  static async getTeacherAnalytics(token) {
    const response = await fetch(`${API_BASE_URL}/teacher/analytics`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
  }

  // ======================== STUDENT-FACING TEACHER MODULE ========================

  // Get assignments for the student's class
  static async getStudentAssignments(token) {
    const response = await fetch(`${API_BASE_URL}/teacher/student/assignments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch assignments');
    return response.json();
  }

  static async getStudentAssignmentDetail(token, id) {
    const response = await fetch(`${API_BASE_URL}/teacher/student/assignments/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch assignment');
    return response.json();
  }

  static async studentSubmitAssignment(token, id, file = null) {
    const formData = new FormData();
    if (file) formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/teacher/student/assignments/${id}/submit`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
      // Do NOT set Content-Type — browser sets it with boundary for multipart
      body: formData
    });
    if (!response.ok) { const e = await response.json(); throw new Error(e.message || 'Failed to submit'); }
    return response.json();
  }

  static async getStudentAttendanceSummary(token) {
    const response = await fetch(`${API_BASE_URL}/teacher/student/attendance`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch attendance');
    return response.json();
  }

  static async getStudentTeacherNotifications(token) {
    const response = await fetch(`${API_BASE_URL}/teacher/student/notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch notifications');
    return response.json();
  }

  static async getMyTasks(token, isStudent = false) {
    const endpoint = isStudent ? '/teacher/student/hod-tasks' : '/teacher/tasks';
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to fetch tasks');
    return response.json();
  }

  static async submitHODTask(token, id, data, isStudent = false) {
    const endpoint = isStudent ? `/teacher/student/hod-tasks/${id}/submit` : `/teacher/tasks/${id}/submit`;
    
    const formData = new FormData();
    if (data.content) formData.append('content', data.content);
    if (data.file) formData.append('file', data.file);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to submit task');
    }
    return response.json();
  }
}

export default ApiService;

