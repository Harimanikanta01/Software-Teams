import React, { useEffect, useState } from "react";
import axios from "axios";
import '../css/taskassign.css'; // We'll use this for styling

const Taskassign = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:9000/twp/employees");
      setEmployees(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching employees:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  if (loading) {
    return <p className="loading-text">Loading employees...</p>;
  }

  return (
    <div className="taskassign-container">
      <h1 className="page-title">Teamwork Portal</h1>
      <div className="employees-grid">
        {employees.map((emp) => (
          <div className="employee-card" key={emp._id}>
            <div className="employee-header">
              <div className="avatar">{emp.name[0]}</div>
              <div>
                <h2>{emp.name}</h2>
                <p>Team Lead: <strong>{emp.teamlead}</strong></p>
                <p>Status: <span className={`status ${emp.status.replace(" ", "-")}`}>{emp.status}</span></p>
              </div>
            </div>

            <h3>Tasks</h3>
            {emp.task.length > 0 ? (
              <div className="tasks-list">
                {emp.task.map((t) => (
                  <div className="task-card" key={t._id}>
                    <p><strong>Description:</strong> {t.description}</p>
                    <p>
                      <strong>File:</strong>{" "}
                      <a href={`http://localhost:9000/uploads/${t.file}`} target="_blank" rel="noopener noreferrer">{t.file}</a>
                    </p>
                    <p><strong>Date:</strong> {new Date(t.date).toLocaleDateString()}</p>
                    <p><strong>Status:</strong> {t.status}</p>
                    <div className="progress-bar-container">
                      <div className="progress-bar" style={{ width: `${t.progress}%` }}>{t.progress}%</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-tasks">No tasks assigned.</p>
            )}

            <h3>Documents</h3>
            {emp.docs.length > 0 ? (
              <ul className="docs-list">
                {emp.docs.map((doc, index) => (
                  <li key={index}>
                    <a href={`http://localhost:9000/uploads/${doc}`} target="_blank" rel="noopener noreferrer">{doc}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="no-docs">No documents uploaded.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Taskassign;
