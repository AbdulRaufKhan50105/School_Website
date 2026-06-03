import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/Card';
import Button from '../../components/Button';
import axios from 'axios';

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('courses');

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
    }
  }, [navigate]);

  return (
    <div>
      <h1 className="mb-4">Admin Dashboard</h1>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <Button variant={activeTab === 'courses' ? 'primary' : 'outline'} onClick={() => setActiveTab('courses')}>Course Management</Button>
        <Button variant={activeTab === 'attendance' ? 'primary' : 'outline'} onClick={() => setActiveTab('attendance')}>Attendance Management</Button>
        <Button variant={activeTab === 'ebooks' ? 'primary' : 'outline'} onClick={() => setActiveTab('ebooks')}>E-Book Management</Button>
      </div>

      <Card hoverEffect={false}>
        {activeTab === 'courses' && <CourseManagement />}
        {activeTab === 'attendance' && <AttendanceManagement />}
        {activeTab === 'ebooks' && <EBookManagement />}
      </Card>
    </div>
  );
};

// --- Mocked Subcomponents for brevity ---

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({
    className: '',
    subject: '',
    book: ''
  });

  const [editId, setEditId] = useState(null);

  // Load Courses
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    const res = await axios.get('http://localhost:5001/api/courses');
    setCourses(res.data);
  };

  // Add Subject
  const handleAdd = async () => {
    await axios.post('http://localhost:5001/api/courses', formData);

    setFormData({
      className: '',
      subject: '',
      book: ''
    });

    fetchCourses();
  };

  // Delete Subject
  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5001/api/courses/${id}`);
    fetchCourses();
  };

  // Edit Subject
  const handleEdit = (course) => {
    setEditId(course._id);

    setFormData({
      className: course.className,
      subject: course.subject,
      book: course.book
    });
  };

  // Update Subject
  const handleUpdate = async () => {
    await axios.put(
      `http://localhost:5001/api/courses/${editId}`,
      formData
    );

    setEditId(null);

    setFormData({
      className: '',
      subject: '',
      book: ''
    });

    fetchCourses();
  };

  return (
    <div>
      <h3>Course Management</h3>

      {/* FORM */}

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Class"
          value={formData.className}
          onChange={(e) =>
            setFormData({
              ...formData,
              className: e.target.value
            })
          }
        />

        <input
          type="text"
          placeholder="Subject"
          value={formData.subject}
          onChange={(e) =>
            setFormData({
              ...formData,
              subject: e.target.value
            })
          }
        />

        <input
          type="text"
          placeholder="Book Name"
          value={formData.book}
          onChange={(e) =>
            setFormData({
              ...formData,
              book: e.target.value
            })
          }
        />

        {editId ? (
          <Button variant="primary" onClick={handleUpdate}>
            Update Subject
          </Button>
        ) : (
          <Button variant="primary" onClick={handleAdd}>
            Add Subject
          </Button>
        )}
      </div>

      {/* TABLE */}

      <table style={{ width: '100%' }}>
        <thead>
          <tr>
            <th>Class</th>
            <th>Subject</th>
            <th>Book</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {courses.map((course) => (
            <tr key={course._id}>
              <td>{course.className}</td>
              <td>{course.subject}</td>
              <td>{course.book}</td>

              <td>
                <button onClick={() => handleEdit(course)}>
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(course._id)}
                  style={{ marginLeft: '10px', color: 'red' }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const AttendanceManagement = () => {
  const [className, setClassName] = useState('');
  const [date, setDate] = useState('');

  const [students, setStudents] = useState([]);

  // LOAD STUDENTS
  const loadStudents = async () => {
    const res = await axios.get(
      `http://localhost:5001/api/students/${className}`
    );

    const studentsWithAttendance = res.data.map((student) => ({
      ...student,
      present: false
    }));

    setStudents(studentsWithAttendance);
  };

  // SAVE ATTENDANCE
  const saveAttendance = async () => {
    await axios.post(
      'http://localhost:5001/api/attendance',
      {
        className,
        date,
        students
      }
    );

    alert('Attendance Saved');
  };

  // GENERATE REPORT
  const generateReport = async () => {
    const res = await axios.get(
      `http://localhost:5001/api/attendance/report/${className}`
    );

    console.log(res.data);

    alert('Monthly Report Generated');
  };

  return (
    <div>
      <h3>Attendance Management</h3>

      <select
        value={className}
        onChange={(e) => setClassName(e.target.value)}
      >
        <option value="">Select Class</option>
        <option value="Class 1">Class 1</option>
        <option value="Class 2">Class 2</option>
      </select>

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      <Button variant="primary" onClick={loadStudents}>
        Load Students
      </Button>

      <table>
        <tbody>
          {students.map((student, index) => (
            <tr key={student._id}>
              <td>{student.name}</td>
              <td>{student.rollNo}</td>

              <td>
                <input
                  type="checkbox"
                  checked={student.present}
                  onChange={(e) => {
                    const updated = [...students];

                    updated[index].present =
                      e.target.checked;

                    setStudents(updated);
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Button variant="primary" onClick={saveAttendance}>
        Save Attendance
      </Button>

      <Button variant="outline" onClick={generateReport}>
        Generate Monthly Report
      </Button>
    </div>
  );
};

const EBookManagement = () => {
  const [title, setTitle] = useState('');
  const [className, setClassName] = useState('');
  const [pdf, setPdf] = useState(null);

  const [books, setBooks] = useState([]);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    const res = await axios.get(
      'http://localhost:5001/api/ebooks'
    );

    setBooks(res.data);
  };

  // UPLOAD PDF
  const handleUpload = async () => {
    const formData = new FormData();

    formData.append('title', title);
    formData.append('className', className);
    formData.append('pdf', pdf);

    await axios.post(
      'http://localhost:5001/api/ebooks',
      formData
    );

    fetchBooks();
  };

  // DELETE BOOK
  const deleteBook = async (id) => {
    await axios.delete(
      `http://localhost:5001/api/ebooks/${id}`
    );

    fetchBooks();
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Book Title"
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        type="text"
        placeholder="Class"
        onChange={(e) => setClassName(e.target.value)}
      />

      <input
        type="file"
        onChange={(e) => setPdf(e.target.files[0])}
      />

      <Button variant="primary" onClick={handleUpload}>
        Upload
      </Button>

      <ul>
        {books.map((book) => (
          <li key={book._id}>
            {book.title}

            <button
              style={{ color: 'red' }}
              onClick={() => deleteBook(book._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
export default Dashboard;
