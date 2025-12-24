import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  CheckCircle,
  Clock,
  Download,
  FileText,
  Filter,
  Search,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  User,
  AlertTriangle,
  Edit,
  Save,
  X,
  Percent,
  UserCircle,
  CalendarCheck,
  RefreshCw
} from "lucide-react";

function EmployeeTasks() {
  const [tasks, setTasks] = useState([]);
  const [name, setName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [expandedTask, setExpandedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [editStatus, setEditStatus] = useState("");
  const [editProgress, setEditProgress] = useState(0);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, overdue: 0 });
  const [error, setError] = useState("");

  // Fetch employee profile and ID
  useEffect(() => {
    const fetchEmployeeInfo = async () => {
      const token = localStorage.getItem("employeetoken");
      if (!token) {
        setError("No authentication token found");
        setLoading(false);
        return;
      }

      try {
        console.log("Fetching employee profile...");
        
        // Try to get profile from endpoint
        const profileRes = await axios.post(
          "http://localhost:9000/twp/employeeprofile",
          {},
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        console.log("Profile response:", profileRes.data);
        
        if (profileRes.data.user) {
          setName(profileRes.data.user.name);
          
          // If backend returns ID, use it
          if (profileRes.data.user._id) {
            setEmployeeId(profileRes.data.user._id);
            console.log("Got employee ID from profile:", profileRes.data.user._id);
          } else {
            // If no ID in profile, fetch from employees list
            await fetchEmployeeIdFromList(profileRes.data.user.name);
          }
        }
      } catch (profileError) {
        console.error("Error fetching profile:", profileError);
        // Try alternative approach
        await fetchEmployeeInfoAlternative();
      }
    };

    fetchEmployeeInfo();
  }, []);

  // Alternative method to fetch employee info
  const fetchEmployeeInfoAlternative = async () => {
    try {
      console.log("Trying alternative method to fetch employee info...");
      const employeesRes = await axios.get("http://localhost:9000/twp/employees");
      
      // Try to get employee name from localStorage
      const storedName = localStorage.getItem("employeename");
      if (storedName) {
        setName(storedName);
        const emp = employeesRes.data.find(e => e.name === storedName);
        if (emp) {
          setEmployeeId(emp._id);
          console.log("Found employee by stored name:", emp._id);
        }
      }
    } catch (error) {
      console.error("Alternative fetch failed:", error);
      setError("Failed to load employee information");
    }
  };

  // Fetch employee ID from employees list
  const fetchEmployeeIdFromList = async (employeeName) => {
    try {
      const employeesRes = await axios.get("http://localhost:9000/twp/employees");
      const emp = employeesRes.data.find(e => e.name === employeeName);
      if (emp) {
        setEmployeeId(emp._id);
        console.log("Found employee ID from list:", emp._id);
      } else {
        console.error("Employee not found in database");
        setError("Employee not found in database");
      }
    } catch (error) {
      console.error("Error fetching employees list:", error);
    }
  };

  // Fetch tasks when name and employeeId are available
  useEffect(() => {
    if (!name || !employeeId) return;
    
    fetchTasks();
  }, [name, employeeId]);

  // Fetch tasks
  const fetchTasks = async () => {
    setLoading(true);
    setError("");
    
    try {
      console.log("Fetching tasks for employee:", { name, employeeId });
      
      const res = await axios.get("http://localhost:9000/twp/employees");
      
      // Find current employee in the list
      const emp = res.data.find(e => {
        // Try multiple matching strategies
        return e._id === employeeId || e.name === name;
      });
      
      console.log("Found employee data:", emp);
      
      if (!emp) {
        setError("Employee data not found");
        setTasks([]);
        return;
      }
      
      const employeeTasks = Array.isArray(emp.task) ? emp.task : [];
      
      // Calculate statistics
      updateStatsFromTasks(employeeTasks);
      
      // Format tasks with defaults
      const tasksWithDefaults = employeeTasks.map((task, index) => ({
        ...task,
        _id: task._id || `temp-${index}-${Date.now()}`,
        status: task.status || "pending",
        progress: typeof task.progress === 'number' ? task.progress : 0,
        date: task.date || new Date(),
        description: task.description || "No description",
        file: task.file || ""
      }));
      
      setTasks(tasksWithDefaults);
      
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setError("Failed to load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Update statistics from tasks
  const updateStatsFromTasks = (taskList) => {
    const now = new Date();
    const completedTasks = taskList.filter(t => t.status === "completed");
    const overdueTasks = taskList.filter(t => {
      if (t.dueDate) {
        try {
          const dueDate = new Date(t.dueDate);
          return t.status !== "completed" && dueDate < now;
        } catch (e) {
          return false;
        }
      }
      return false;
    });

    setStats({
      total: taskList.length,
      completed: completedTasks.length,
      pending: taskList.length - completedTasks.length - overdueTasks.length,
      overdue: overdueTasks.length
    });
  };

  // Update task status
  const updateTaskStatus = async (taskId, newStatus) => {
    if (!employeeId || !taskId || employeeId === "undefined") {
      alert("Cannot update: Missing employee information. Please refresh the page.");
      return;
    }

    setUpdating(true);
    
    try {
      console.log("Updating task status:", { 
        employeeId, 
        taskId, 
        newStatus,
        endpoint: `http://localhost:9000/twp/updatetaskstatus/${employeeId}`
      });

      const response = await axios.put(
        `http://localhost:9000/twp/updatetaskstatus/${employeeId}`,
        {
          taskId,
          status: newStatus
        }
      );

      console.log("Status update response:", response.data);

      if (response.status === 200) {
        // Update local state
        const updatedTasks = tasks.map(task => 
          task._id === taskId ? { 
            ...task, 
            status: newStatus,
            updatedAt: new Date().toISOString()
          } : task
        );
        
        setTasks(updatedTasks);
        updateStatsFromTasks(updatedTasks);
        
        alert("Task status updated successfully!");
      }
    } catch (error) {
      console.error("Error updating task status:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Failed to update task status";
      alert(`Error: ${errorMessage}`);
    } finally {
      setUpdating(false);
    }
  };

  // Update task progress
  const updateTaskProgress = async (taskId, progress) => {
    if (!employeeId || !taskId || employeeId === "undefined") {
      alert("Cannot update: Missing employee information. Please refresh the page.");
      return;
    }

    setUpdating(true);
    
    try {
      console.log("Updating task progress:", { 
        employeeId, 
        taskId, 
        progress,
        endpoint: `http://localhost:9000/twp/updatetaskprogress/${employeeId}`
      });

      const response = await axios.put(
        `http://localhost:9000/twp/updatetaskprogress/${employeeId}`,
        {
          taskId,
          progress: parseInt(progress)
        }
      );

      console.log("Progress update response:", response.data);

      if (response.status === 200) {
        // Update local state
        const updatedTasks = tasks.map(task => 
          task._id === taskId ? { 
            ...task, 
            progress: parseInt(progress),
            updatedAt: new Date().toISOString()
          } : task
        );
        
        setTasks(updatedTasks);
        alert("Task progress updated successfully!");
      }
    } catch (error) {
      console.error("Error updating task progress:", error);
      console.error("Error response:", error.response?.data);
      
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Failed to update task progress";
      alert(`Error: ${errorMessage}`);
    } finally {
      setUpdating(false);
    }
  };

  // Save both status and progress updates
  const saveEdits = async (taskId) => {
    const task = tasks.find(t => t._id === taskId);
    if (!task) return;

    const statusChanged = editStatus !== task.status;
    const progressChanged = editProgress !== task.progress;

    if (statusChanged) {
      await updateTaskStatus(taskId, editStatus);
    }
    
    if (progressChanged) {
      await updateTaskProgress(taskId, editProgress);
    }
    
    setEditingTask(null);
  };

  // Start editing a task
  const startEditing = (task) => {
    setEditingTask(task._id);
    setEditStatus(task.status || "pending");
    setEditProgress(task.progress || 0);
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingTask(null);
    setEditStatus("");
    setEditProgress(0);
  };

  // Filter and sort tasks
  const filteredTasks = tasks
    .filter(task => {
      const matchesSearch = task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (task.project && task.project.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesFilter = statusFilter === "all" || task.status === statusFilter;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.date) - new Date(a.date);
      } else if (sortBy === "priority") {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
      }
      return 0;
    });

  const toggleTaskExpand = (taskId) => {
    setExpandedTask(expandedTask === taskId ? null : taskId);
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) 
        ? "Invalid date" 
        : date.toLocaleDateString("en-US", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric"
          });
    } catch (error) {
      return "Invalid date";
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return "#10b981";
    if (progress >= 50) return "#f59e0b";
    return "#ef4444";
  };

  const refreshTasks = () => {
    fetchTasks();
  };

  if (loading) {
    return (
      <div className="employee-tasks-loading">
        <div className="loading-spinner"></div>
        <p>Loading your tasks...</p>
        {error && <p className="error-message">{error}</p>}
      </div>
    );
  }

  return (
    <div className="employee-tasks-container">
      {/* Debug info - remove in production */}
      <div className="debug-info" style={{ display: 'none' }}>
        <p>Employee: {name}</p>
        <p>Employee ID: {employeeId || "Not found"}</p>
        <p>Tasks loaded: {tasks.length}</p>
      </div>

      {/* Header */}
      <div className="tasks-header">
        <div className="welcome-section">
          <div className="welcome-text">
            <h1>Welcome back, {name || "Employee"}!</h1>
            <p>Manage and update your task progress here</p>
            {error && <p className="error-message">{error}</p>}
          </div>
          <div className="user-avatar">
            <User size={40} />
          </div>
        </div>

        {/* Refresh Button */}
        <div className="refresh-section">
          <button 
            className="refresh-btn"
            onClick={refreshTasks}
            disabled={updating}
          >
            <RefreshCw size={20} />
            {updating ? "Updating..." : "Refresh Tasks"}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-container">
          <div className="stat-card total-tasks">
            <div className="stat-content">
              <div className="stat-text">
                <h3>Total Tasks</h3>
                <p className="stat-number">{stats.total}</p>
              </div>
              <div className="stat-icon">
                <FileText size={28} />
              </div>
            </div>
          </div>

          <div className="stat-card completed-tasks">
            <div className="stat-content">
              <div className="stat-text">
                <h3>Completed</h3>
                <p className="stat-number">{stats.completed}</p>
              </div>
              <div className="stat-icon">
                <CheckCircle size={28} />
              </div>
            </div>
          </div>

          <div className="stat-card pending-tasks">
            <div className="stat-content">
              <div className="stat-text">
                <h3>Pending</h3>
                <p className="stat-number">{stats.pending}</p>
              </div>
              <div className="stat-icon">
                <Clock size={28} />
              </div>
            </div>
          </div>

          <div className="stat-card overdue-tasks">
            <div className="stat-content">
              <div className="stat-text">
                <h3>Overdue</h3>
                <p className="stat-number">{stats.overdue}</p>
              </div>
              <div className="stat-icon">
                <AlertTriangle size={28} />
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="tasks-controls">
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search tasks by description or project..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-controls">
            <div className="filter-group">
              <Filter className="filter-icon" size={20} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="status-filter"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="date">Sort by Date</option>
              <option value="priority">Sort by Priority</option>
            </select>
          </div>
        </div>

        {/* Tasks List */}
        <div className="tasks-list">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <AlertCircle size={64} />
              <h3>No tasks found</h3>
              <p>
                {searchTerm || statusFilter !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "You don't have any tasks assigned yet"}
              </p>
              <button 
                className="refresh-btn"
                onClick={refreshTasks}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task._id}
                className={`task-card ${expandedTask === task._id ? 'expanded' : ''}`}
              >
                <div
                  className="task-header"
                  onClick={() => toggleTaskExpand(task._id)}
                >
                  <div className="task-main-info">
                    <div className="task-badges">
                      <span className={`priority-badge priority-${task.priority || 'normal'}`}>
                        {task.priority?.toUpperCase() || "NORMAL"}
                      </span>
                      <span className={`status-badge status-${task.status}`}>
                        {task.status?.replace("-", " ").toUpperCase() || "PENDING"}
                      </span>
                      {task.project && (
                        <span className="project-badge">
                          {task.project}
                        </span>
                      )}
                    </div>
                    <h3 className="task-title">{task.description}</h3>
                    
                    {/* Progress Bar */}
                    <div className="progress-display">
                      <div className="progress-label">
                        <Percent size={14} />
                        <span>Progress: {task.progress || 0}%</span>
                      </div>
                      <div className="progress-track">
                        <div 
                          className="progress-fill-bar"
                          style={{ 
                            width: `${task.progress || 0}%`,
                            backgroundColor: getProgressColor(task.progress || 0)
                          }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="task-meta">
                      <div className="meta-item">
                        <CalendarDays size={16} />
                        <span>Created: {formatDate(task.date)}</span>
                      </div>
                      {task.dueDate && (
                        <div className="meta-item">
                          <Clock size={16} />
                          <span>Due: {formatDate(task.dueDate)}</span>
                        </div>
                      )}
                      {task.updatedAt && (
                        <div className="meta-item">
                          <CalendarCheck size={16} />
                          <span>Updated: {formatDate(task.updatedAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="task-expand-icon">
                    {expandedTask === task._id ? (
                      <ChevronUp size={24} />
                    ) : (
                      <ChevronDown size={24} />
                    )}
                  </div>
                </div>

                {/* Expanded Content */}
                {expandedTask === task._id && (
                  <div className="task-details">
                    <div className="details-grid">
                      <div className="details-section">
                        <h4>Task Details</h4>
                        <p className="task-description">
                          {task.details || "No additional details provided."}
                        </p>
                      </div>
                      
                      {/* Update Section */}
                      <div className="details-section">
                        <div className="section-header">
                          <h4>Update Progress</h4>
                          {editingTask === task._id ? (
                            <div className="edit-actions">
                              <button 
                                className="save-btn"
                                onClick={() => saveEdits(task._id)}
                                disabled={updating}
                              >
                                <Save size={16} />
                                {updating ? "Saving..." : "Save"}
                              </button>
                              <button 
                                className="cancel-btn"
                                onClick={cancelEditing}
                                disabled={updating}
                              >
                                <X size={16} />
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button 
                              className="edit-btn"
                              onClick={() => startEditing(task)}
                              disabled={updating}
                            >
                              <Edit size={16} />
                              Edit
                            </button>
                          )}
                        </div>
                        
                        {editingTask === task._id ? (
                          <div className="edit-form">
                            <div className="form-group">
                              <label>
                                <UserCircle size={16} />
                                Status
                              </label>
                              <select
                                value={editStatus}
                                onChange={(e) => setEditStatus(e.target.value)}
                                className="status-select"
                                disabled={updating}
                              >
                                <option value="pending">Pending</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="overdue">Overdue</option>
                              </select>
                            </div>
                            
                            <div className="form-group">
                              <label>
                                <Percent size={16} />
                                Progress (%)
                              </label>
                              <div className="progress-slider-container">
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  value={editProgress}
                                  onChange={(e) => setEditProgress(e.target.value)}
                                  className="progress-slider"
                                  disabled={updating}
                                />
                                <span className="progress-value">{editProgress}%</span>
                              </div>
                            </div>
                            
                            {/* Quick Status Buttons */}
                            <div className="quick-status-buttons">
                              <button 
                                className="status-btn pending"
                                onClick={() => {
                                  setEditStatus("pending");
                                  setEditProgress(0);
                                }}
                                disabled={updating}
                              >
                                0% - Not Started
                              </button>
                              <button 
                                className="status-btn in-progress"
                                onClick={() => {
                                  setEditStatus("in-progress");
                                  setEditProgress(50);
                                }}
                                disabled={updating}
                              >
                                50% - In Progress
                              </button>
                              <button 
                                className="status-btn completed"
                                onClick={() => {
                                  setEditStatus("completed");
                                  setEditProgress(100);
                                }}
                                disabled={updating}
                              >
                                100% - Complete
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="current-info">
                            <div className="info-row">
                              <span className="info-label">Current Status:</span>
                              <span className={`status-display status-${task.status}`}>
                                {task.status?.replace("-", " ").toUpperCase() || "PENDING"}
                              </span>
                            </div>
                            <div className="info-row">
                              <span className="info-label">Progress:</span>
                              <span className="progress-display-value">
                                {task.progress || 0}%
                              </span>
                            </div>
                            <div className="info-row">
                              <span className="info-label">Last Updated:</span>
                              <span className="update-time">
                                {task.updatedAt ? formatDate(task.updatedAt) : "Never"}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Attachments Section */}
                    <div className="details-grid">
                      <div className="details-section">
                        <h4>Attachments</h4>
                        {task.file ? (
                          <div className="attachment-card">
                            <div className="attachment-icon">
                              <FileText size={24} />
                            </div>
                            <div className="attachment-info">
                              <p className="attachment-name">{task.file}</p>
                              <a
                                href={`http://localhost:9000/uploads/${task.file}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="download-link"
                              >
                                <Download size={16} />
                                Download File
                              </a>
                            </div>
                          </div>
                        ) : (
                          <p className="no-attachments">No attachments</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer Stats */}
        <div className="tasks-footer">
          <p>Showing {filteredTasks.length} of {tasks.length} tasks</p>
          <div className="progress-container">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="progress-text">
              {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% Complete
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeTasks;