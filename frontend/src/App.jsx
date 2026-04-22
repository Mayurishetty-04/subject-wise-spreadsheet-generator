import React, { useState } from 'react';
import StudentRow from './components/StudentRow';

function App() {
  const [metadata, setMetadata] = useState({
    semester: '',
    subjectCode: '',
    subjectName: '',
    section: ''
  });

  const [students, setStudents] = useState([]);

  const handleMetadataChange = (e) => {
    const { name, value } = e.target;
    setMetadata(prev => ({ ...prev, [name]: value }));
  };

  const addStudent = () => {
    setStudents(prev => [
      ...prev,
      { usn: '', name: '', cia1: '', cia2: '', cia3: '', assignment: '', quiz: '' }
    ]);
  };

  const updateStudent = (index, field, value) => {
    const newStudents = [...students];
    newStudents[index][field] = value;
    setStudents(newStudents);
  };

  const removeStudent = (index) => {
    setStudents(prev => prev.filter((_, i) => i !== index));
  };

  const generateExcel = async () => {
    if (!metadata.subjectCode || !students.length) {
      alert("Please fill subject code and add at least one student.");
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/generate-excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...metadata, students })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${metadata.subjectCode}_marks.xlsx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        alert("Failed to generate excel");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend");
    }
  };

  return (
    <div className="app-container">
      <h1 className="animate-fade-in">Subject-wise Spreadsheet Generator</h1>
      
      <div className="glass-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="input-group">
          <div className="field">
            <label>Semester</label>
            <input 
              name="semester" 
              value={metadata.semester} 
              onChange={handleMetadataChange} 
              placeholder="e.g. 4th"
            />
          </div>
          <div className="field">
            <label>Subject Code</label>
            <input 
              name="subjectCode" 
              value={metadata.subjectCode} 
              onChange={handleMetadataChange} 
              placeholder="e.g. 21CS42"
            />
          </div>
          <div className="field">
            <label>Subject Name</label>
            <input 
              name="subjectName" 
              value={metadata.subjectName} 
              onChange={handleMetadataChange} 
              placeholder="e.g. Java Programming"
            />
          </div>
          <div className="field">
            <label>Section</label>
            <input 
              name="section" 
              value={metadata.section} 
              onChange={handleMetadataChange} 
              placeholder="e.g. A"
            />
          </div>
        </div>
      </div>

      <div className="glass-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="student-row-header">
          <h2>Student Marks</h2>
          <button onClick={addStudent} className="btn btn-primary">
            + Add Student
          </button>
        </div>

        <div className="student-table-container">
          <table className="student-table">
            <thead>
              <tr>
                <th>SL.NO</th>
                <th>USN</th>
                <th>Name</th>
                <th>CIA-1 (50)</th>
                <th>CIA-2 (50)</th>
                <th>CIA-3 (50)</th>
                <th>CIA Avg</th>
                <th>Assgn (10)</th>
                <th>Quiz (30)</th>
                <th>A+Q (20)</th>
                <th>Final (50)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <StudentRow 
                  key={i} 
                  index={i} 
                  student={s} 
                  updateStudent={updateStudent} 
                  removeStudent={removeStudent}
                />
              ))}
            </tbody>
          </table>
          {students.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No students added yet. Click "+ Add Student" to begin.
            </div>
          )}
        </div>
      </div>

      <div className="controls animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <button onClick={generateExcel} className="btn btn-primary" style={{ padding: '16px 40px', fontSize: '1.1rem' }}>
          Generate Excel Spreadsheet
        </button>
      </div>
    </div>
  );
}

export default App;