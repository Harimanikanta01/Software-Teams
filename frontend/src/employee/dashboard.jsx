import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../css/employee.css";

import EmployeeTasks from "./EmployeeTasks";
import EmployeeProfile from "./EmployeeProfile";
import EmployeeReports from "./EmployeeReports";

function EmployeeDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ tasks: 0, completed: 0, pending: 0 });
  const [recentActivities, setRecentActivities] = useState([]);

  const navigate = useNavigate();
  const token = localStorage.getItem("employeetoken");

  const handleLogout = () => {
    localStorage.removeItem("employeetoken");
    localStorage.removeItem("employeename");
    navigate("/employeelogin");
  };

  const fetchProfile = async () => {
    try {
      const res = await axios.post(
        "http://localhost:9000/twp/employeeprofile",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProfile(res.data.user);
      localStorage.setItem("employeename", res.data.user.name);
    } catch (error) {
      handleLogout();
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get("http://localhost:9000/twp/employees");
      const emp = res.data.find(e => e.name === profile?.name);
      if (emp?.task) {
        const completed = emp.task.filter(t => t.status === "completed").length;
        setStats({
          tasks: emp.task.length,
          completed: completed,
          pending: emp.task.length - completed
        });
        
        // Set recent activities
        const recent = emp.task
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 3)
          .map(task => ({
            id: task._id,
            type: task.status === "completed" ? "completed" : "assigned",
            title: task.description,
            time: new Date(task.date).toLocaleDateString()
          }));
        setRecentActivities(recent);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  useEffect(() => {
    if (!token) handleLogout();
    fetchProfile();
  }, []);

  useEffect(() => {
    if (profile) {
      fetchStats();
    }
  }, [profile]);

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "tasks", label: "My Tasks", icon: "📋" },
    { id: "reports", label: "Reports", icon: "📈" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="dashboard-content">
            {/* Welcome Section */}
            <div className="welcome-card">
              <div className="welcome-text">
                <h1>Welcome back, {profile?.name}! 👋</h1>
                <p className="welcome-subtitle">Here's what's happening with your tasks today</p>
              </div>
              <div className="date-display">
                <div className="date-day">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</div>
                <div className="date-full">{new Date().toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card total-tasks">
                <div className="stat-icon">📝</div>
                <div className="stat-content">
                  <h3>Total Tasks</h3>
                  <p className="stat-number">{stats.tasks}</p>
                </div>
              </div>

              <div className="stat-card completed-tasks">
                <div className="stat-icon">✅</div>
                <div className="stat-content">
                  <h3>Completed</h3>
                  <p className="stat-number">{stats.completed}</p>
                </div>
              </div>

              <div className="stat-card pending-tasks">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <h3>Pending</h3>
                  <p className="stat-number">{stats.pending}</p>
                </div>
              </div>

              <div className="stat-card progress-card">
                <div className="stat-icon">📈</div>
                <div className="stat-content">
                  <h3>Progress</h3>
                  <p className="stat-number">
                    {stats.tasks > 0 ? Math.round((stats.completed / stats.tasks) * 100) : 0}%
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions-section">
              <h2 className="section-title">Quick Actions</h2>
              <div className="quick-actions-grid">
                <button 
                  className="quick-action-btn"
                  onClick={() => setActiveSection("tasks")}
                >
                  <span className="action-icon">➕</span>
                  <span className="action-text">View All Tasks</span>
                </button>

                <button 
                  className="quick-action-btn"
                  onClick={() => setActiveSection("reports")}
                >
                  <span className="action-icon">📊</span>
                  <span className="action-text">Generate Report</span>
                </button>

                <button 
                  className="quick-action-btn"
                  onClick={() => setActiveSection("profile")}
                >
                  <span className="action-icon">👤</span>
                  <span className="action-text">Update Profile</span>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="recent-activity-section">
              <h2 className="section-title">Recent Activity</h2>
              <div className="activity-list">
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity) => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-icon">
                        {activity.type === "completed" ? "✅" : "📌"}
                      </div>
                      <div className="activity-content">
                        <p className="activity-title">{activity.title}</p>
                        <span className="activity-time">
                          {activity.type === "completed" ? "Completed" : "Assigned"} • {activity.time}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-activities">
                    <p>No recent activities found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case "tasks":
        return <EmployeeTasks />;

      case "reports":
        return <EmployeeReports />;

      case "profile":
        return <EmployeeProfile profile={profile} />;

      default:
        return <p>Coming soon...</p>;
    }
  };

  return (
    <div className="emp-dashboard-wrapper">
      {/* Sidebar */}
      <aside className="emp-sidebar">
        <div className="sidebar-header">
          <div className="logo-section">
            <div className="logo-icon">🏢</div>
            <h1 className="logo-text">WorkSync</h1>
            <span className="logo-badge">EMPLOYEE</span>
          </div>
        </div>

        {/* User Profile */}
        <div className="user-profile-section">
          <div className="user-avatar-large">
            {profile?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="user-info">
            <h3 className="user-name">{profile?.name}</h3>
            <p className="user-role">{profile?.position || "Employee"}</p>
            <p className="user-email">{profile?.email || "employee@company.com"}</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeSection === item.id ? "active" : ""}`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {activeSection === item.id && <div className="nav-indicator"></div>}
            </button>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <span className="logout-icon">🚪</span>
            <span className="logout-text">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="emp-main">
        {/* Top Header */}
        <header className="main-header">
          <div className="header-left">
            <h1 className="page-title">
              {menuItems.find((i) => i.id === activeSection)?.label}
            </h1>
            <p className="page-subtitle">
              {activeSection === "dashboard" 
                ? "Overview and quick actions"
                : activeSection === "tasks"
                ? "Manage your assigned tasks"
                : activeSection === "reports"
                ? "Generate and view reports"
                : "View and update your profile"}
            </p>
          </div>
          <div className="header-right">
            <div className="notification-bell">
              <span className="bell-icon">🔔</span>
              <span className="notification-count">3</span>
            </div>
            <div className="current-time">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <section className="main-body">
          {renderContent()}
        </section>
      </main>
    </div>
  );
}

export default EmployeeDashboard;