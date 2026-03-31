import { useState, useEffect } from "react";
import axios from "axios";
import '../css/managerdashboard.css';
import { useNavigate } from "react-router-dom";
import TeamMembers from './teammembers.jsx';
import Taskassign from "./taskassighn.jsx";
import Reports from "./reports.jsx"; // Add this import

function ManagerDashboard() {
  const [managerData, setManagerData] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [activeView, setActiveView] = useState("dashboard");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const res12 = import.meta.env.VITE_REACT_APP_URL;
const manager=localStorage.getItem("managername")
  // Fetch manager info
  const fetchManagerData = async () => {
    try {
      const response = await axios.get(`${res12}/twp/security`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setManagerData(response.data);
    } catch (error) {
      console.error("Error fetching manager data:", error);
    }
  };

  // Fetch employees data
  const fetchEmployees = async () => {
    try {
      const response = await axios.get("http://localhost:9000/twp/employees");
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees data:", error);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/managerlogin");
  };

  useEffect(() => {
    if (token) {
      fetchManagerData();
      fetchEmployees();
    } else {
      navigate("/managerlogin");
    }
  }, [token]);

  useEffect(() => {
    if (managerData?.user?.usernam) {
      localStorage.setItem("managername", managerData.user.usernam);
    }
  }, [managerData]);

  // Task statistics
  const totalTasks = employees.reduce((sum, emp) => sum + (emp.task?.length || 0), 0);
  const completedTasks = employees.reduce(
    (sum, emp) => sum + (emp.task?.filter(t => t.status === "completed").length || 0),
    0
  );
  const pendingTasks = totalTasks - completedTasks;

  // Get employee overall status based on tasks
  const getEmployeeStatus = (emp) => {
    if (!emp.task || emp.task.length === 0) return "No tasks";
    const allCompleted = emp.task.every(t => t.status === "completed");
    return allCompleted ? "Completed" : "Not Completed";
  };

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>TeamworkPortal</h2>
        <ul>
          <li className="fade-in" onClick={() => setActiveView("dashboard")}>Dashboard</li>
          <li className="fade-in delay-1" onClick={() => setActiveView("tasks")}>Tasks Assigned By Team Leads</li>
          <li className="fade-in delay-2" onClick={() => setActiveView("teamMembers")}>View And Add Team Leads</li>
          <li className="fade-in delay-3" onClick={() => setActiveView("reports")}>Reports</li> {/* Updated this line */}
          <li className="fade-in delay-4" onClick={() => setActiveView("settings")}>Settings</li>
        </ul>
      </aside>

      <main className="main-content">
        {activeView === "dashboard" && (
          <>
            <header className="dashboard-header fade-in">
              <div>
                <h1>Welcome, { manager}</h1>
                <p>Manager ID: {managerData?.user?.managerid || "N/A"}</p>
              </div>
              <button onClick={logout} className="logout-btn fade-in delay-1">Logout</button>
            </header>

            <section className="stats-cards">
              <div className="card gradient-card fade-up"> 
                <h3>Total Tasks</h3>
                <p>{totalTasks}</p>
              </div>
              <div className="card gradient-card fade-up delay-1"> 
                <h3>Completed</h3>
                <p>{completedTasks}</p>
              </div>
              <div className="card gradient-card fade-up delay-2"> 
                <h3>Pending</h3>
                <p>{pendingTasks}</p>
              </div>
            </section>

            <section className="team-section fade-in delay-2">
              <h2>Team Overview</h2>
              <div className="team-cards">
                {employees.length === 0 && <p>No team members found.</p>}
                {employees.map((emp, idx) => (
                  <div className={`team-card fade-up delay-${idx}`} key={emp._id}>
                    <div className="avatar">{emp.name?.[0]?.toUpperCase() || "?"}</div>
                    <p>{emp.name || "Unnamed"}</p>
                    <p>Team Lead: {emp.teamlead || "N/A"}</p>
                    <p>Status: {getEmployeeStatus(emp)}</p>

                    <div className="tasks-list">
                      <h4>Tasks</h4>
                      {emp.task?.map((t, tidx) => (
                        <div key={t._id || tidx} className="task-card">
                          <p><strong>Description:</strong> {t.description}</p>
                          <p><strong>File:</strong> {t.file}</p>
                          <p><strong>Date:</strong> {new Date(t.date).toLocaleDateString()}</p>
                          <p><strong>Status:</strong> {t.status}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeView === "tasks" && (
          <section className="tasks-section fade-in">
            <Taskassign />
          </section>
        )}

        {activeView === "teamMembers" && (
          <section className="team-section fade-in">
            <TeamMembers />
          </section>
        )}

        {/* Add Reports Section */}
        {activeView === "reports" && (
          <section className="reports-section fade-in">
            <Reports />
          </section>
        )}
      </main>
    </div>
  );
}

export default ManagerDashboard;