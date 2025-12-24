import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../css/teamleadnew.css";
import AddEmployee from "./addemp";
import Employees from "./viewemp";
import AddTask from "./addtask";

function TeamleadDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [employees, setEmployees] = useState([]);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/teamleadlogin");
  };

  // Fetch team lead profile
  const fetchProfile = async () => {
    if (!token) return;
    try {
      const res = await axios.get("http://localhost:9000/twp/teamleadsecurity", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(res.data.user);
      localStorage.setItem("teamleadname", res.data.user.username);
    } catch (err) {
      console.error("Failed to fetch profile", err);
      handleLogout();
    }
  };

  // Fetch employees for this team lead
  const fetchEmployees = async () => {
    try {
      const res = await axios.get("http://localhost:9000/twp/employees"); // optionally filter by teamlead
      const teamEmployees = res.data.filter(emp => emp.teamlead === profile?.username);
      setEmployees(teamEmployees);
    } catch (err) {
      console.error("Failed to fetch employees", err);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (profile) fetchEmployees();
  }, [profile]);

  // Task stats
  const totalTasks = employees.reduce((sum, emp) => sum + (emp.task?.length || 0), 0);
  const completedTasks = employees.reduce(
    (sum, emp) => sum + (emp.task?.filter(t => t.status === "completed").length || 0),
    0
  );
  const pendingTasks = totalTasks - completedTasks;

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "employees", label: "Employees", icon: "👥" },
    { id: "add-employee", label: "Add Employee", icon: "➕" },
    { id: "tasks", label: "Tasks", icon: "📋" },
    { id: "add-task", label: "Add Task", icon: "➕" },
    { id: "reports", label: "Reports", icon: "📈" },
    { id: "account", label: "Account", icon: "👤" },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="dashboard-content">
            <h2>Welcome back, {profile?.username || "Team Lead"} 👋</h2>

            <section className="stats-cards">
              <div className="card">
                <h3>Total Employees</h3>
                <p>{employees.length}</p>
              </div>
              <div className="card">
                <h3>Total Tasks</h3>
                <p>{totalTasks}</p>
              </div>
              <div className="card">
                <h3>Completed Tasks</h3>
                <p>{completedTasks}</p>
              </div>
              <div className="card">
                <h3>Pending Tasks</h3>
                <p>{pendingTasks}</p>
              </div>
            </section>

            <section className="team-overview">
              <h3>Team Employees</h3>
              {employees.length === 0 && <p>No employees assigned yet.</p>}
              {employees.map(emp => (
                <div key={emp._id} className="employee-card">
                  <p><strong>Name:</strong> {emp.name}</p>
                  <p><strong>Tasks:</strong> {emp.task?.length || 0}</p>
                  <p><strong>Status:</strong> {emp.task?.every(t => t.status === "completed") ? "Completed" : "Not Completed"}</p>
                </div>
              ))}
            </section>
          </div>
        );

      case "employees":
        return <Employees />;

      case "add-employee":
        return <AddEmployee />;

      case "tasks":
      case "add-task":
        return <AddTask />;

      case "account":
        return (
          <div className="profile-section">
            <h2>👤 Profile</h2>
            {profile ? (
              <div className="profile-details">
                <p><strong>Username:</strong> {profile.username}</p>
                <p><strong>Token Issued At:</strong> {new Date(profile.iat * 1000).toLocaleString()}</p>
                <p><strong>Token Expiry:</strong> {new Date(profile.exp * 1000).toLocaleString()}</p>
              </div>
            ) : (
              <p>Loading profile...</p>
            )}
          </div>
        );

      default:
        return <p>Feature coming soon...</p>;
    }
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>TeamLead Portal</h2>
          <div className="user-profile">
            <div className="avatar">{profile?.username?.charAt(0).toUpperCase() || "T"}</div>
            <div className="user-info">
              <h3>{profile?.username || "Team Lead"}</h3>
              <p>Team Lead</p>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {menuItems.map((item) => (
              <li key={item.id}>
                <button
                  className={`nav-btn ${activeSection === item.id ? "active" : ""}`}
                  onClick={() => setActiveSection(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </div>

      <div className="main-content">
        <div className="content-header">
          <h1>{menuItems.find((item) => item.id === activeSection)?.label}</h1>
        </div>
        <div className="content-body">{renderContent()}</div>
      </div>
    </div>
  );
}

export default TeamleadDashboard;
