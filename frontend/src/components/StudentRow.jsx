import React from 'react';

const StudentRow = ({ student, index, updateStudent, removeStudent }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    updateStudent(index, name, value);
  };

  const cia1_30 = (parseFloat(student.cia1 || 0) * 0.6).toFixed(1);
  const cia2_30 = (parseFloat(student.cia2 || 0) * 0.6).toFixed(1);
  const cia3_30 = (parseFloat(student.cia3 || 0) * 0.6).toFixed(1);
  const ciaAvg = ((parseFloat(cia1_30) + parseFloat(cia2_30) + parseFloat(cia3_30)) / 3).toFixed(1);
  
  const reducedQuiz = (parseFloat(student.quiz || 0) / 3).toFixed(2);
  const aqTotal = (parseFloat(student.assignment || 0) + parseFloat(reducedQuiz)).toFixed(2);
  const finalTotal = (parseFloat(ciaAvg) + parseFloat(aqTotal)).toFixed(2);

  return (
    <tr className="animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
      <td>{index + 1}</td>
      <td>
        <input 
          type="text" 
          name="usn" 
          value={student.usn} 
          onChange={handleChange} 
          placeholder="USN"
          style={{ width: '120px' }}
        />
      </td>
      <td>
        <input 
          type="text" 
          name="name" 
          value={student.name} 
          onChange={handleChange} 
          placeholder="Name"
          style={{ width: '180px' }}
        />
      </td>
      <td>
        <input 
          type="number" 
          name="cia1" 
          value={student.cia1} 
          onChange={handleChange} 
          className="mark-input"
          max="50"
        />
        <span className="reduced-val">{cia1_30}</span>
      </td>
      <td>
        <input 
          type="number" 
          name="cia2" 
          value={student.cia2} 
          onChange={handleChange} 
          className="mark-input"
          max="50"
        />
        <span className="reduced-val">{cia2_30}</span>
      </td>
      <td>
        <input 
          type="number" 
          name="cia3" 
          value={student.cia3} 
          onChange={handleChange} 
          className="mark-input"
          max="50"
        />
        <span className="reduced-val">{cia3_30}</span>
      </td>
      <td className="total-cell">{ciaAvg}</td>
      <td>
        <input 
          type="number" 
          name="assignment" 
          value={student.assignment} 
          onChange={handleChange} 
          className="mark-input"
          max="10"
        />
      </td>
      <td>
        <input 
          type="number" 
          name="quiz" 
          value={student.quiz} 
          onChange={handleChange} 
          className="mark-input"
          max="30"
        />
        <span className="reduced-val">{reducedQuiz}</span>
      </td>
      <td className="total-cell">{aqTotal}</td>
      <td className="final-cell">{finalTotal}</td>
      <td>
        <button onClick={() => removeStudent(index)} className="btn btn-danger">
          &times;
        </button>
      </td>
    </tr>
  );
};

export default StudentRow;
