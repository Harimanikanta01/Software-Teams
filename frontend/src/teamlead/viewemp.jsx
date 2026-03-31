import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "../css/employee.css";
import {
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  X,
  Download,
  Upload,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  User,
  FileText,
  RefreshCw,
  Users
} from "lucide-react";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [editId, setEditId] = useState(null);
  const [taskEmpId, setTaskEmpId] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    password: "",
    teamlead: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedTeamLead, setSelectedTeamLead] = useState("all");
  const [teamLeads, setTeamLeads] = useState([]);
  const [taskDesc, setTaskDesc] = useState("");
  const [deadline, setDeadline] = useState(""); 
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Fetch employees with proper progress data
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:9000/twp/employees");
      console.log("Fetched employees:", res.data);
      
      // Ensure tasks have progress field
      const employeesWithProgress = res.data.map(emp => ({
        ...emp,
        task: Array.isArray(emp.task) ? emp.task.map(task => ({
          ...task,
          progress: task.progress || 0,
          status: task.status || 'pending',
          updatedAt: task.updatedAt || new Date()
        })) : []
      }));
      
      setEmployees(employeesWithProgress);
      setFilteredEmployees(employeesWithProgress);
      
      // Extract unique team leads for filtering
      const leads = [...new Set(employeesWithProgress
        .map(emp => emp.teamlead)
        .filter(lead => lead && lead.trim() !== "")
      )];
      setTeamLeads(leads);
      
      toast.success("Employees loaded successfully");
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast.error("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Filter and search
  useEffect(() => {
    let filtered = employees;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (emp) =>
          emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.teamlead.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filter === "withTasks") {
      filtered = filtered.filter((emp) => emp.task && emp.task.length > 0);
    } else if (filter === "withoutTasks") {
      filtered = filtered.filter((emp) => !emp.task || emp.task.length === 0);
    } else if (filter === "completedTasks") {
      filtered = filtered.filter((emp) => 
        emp.task && emp.task.some(task => task.status === 'completed')
      );
    } else if (filter === "overdueTasks") {
      filtered = filtered.filter((emp) => 
        emp.task && emp.task.some(task => {
          if (task.deadline) {
            const dueDate = new Date(task.deadline);
            return task.status !== 'completed' && dueDate < new Date();
          }
          return false;
        })
      );
    }

    // Team lead filter
    if (selectedTeamLead !== "all") {
      filtered = filtered.filter(emp => 
        emp.teamlead && emp.teamlead.toLowerCase() === selectedTeamLead.toLowerCase()
      );
    }

    setFilteredEmployees(filtered);
  }, [searchTerm, filter, selectedTeamLead, employees]);

  // Delete employee
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await axios.delete(`http://localhost:9000/twp/deleteemployee/${id}`);
        toast.success("Employee deleted successfully");
        fetchEmployees();
      } catch {
        toast.error("Failed to delete employee");
      }
    }
  };

  // Start editing
  const startEdit = (emp) => {
    setEditId(emp._id);
    setEditData({
      name: emp.name,
      password: emp.password,
      teamlead: emp.teamlead,
    });
  };

  // Update employee
  const handleRename = async () => {
    if (!editData.name.trim() || !editData.teamlead.trim()) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      await axios.put(
        `http://localhost:9000/twp/updateemployee/${editId}`,
        editData
      );
      toast.success("Employee updated successfully");
      setEditId(null);
      fetchEmployees();
    } catch {
      toast.error("Update failed");
    }
  };

  // Start adding task
  const startTask = (emp) => {
    setTaskEmpId(emp._id);
    setTaskDesc("");
    setDeadline("");
    setFile(null);
    setFilePreview(null);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setFilePreview(null);
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setFilePreview(null);
  };

  // Add task with progress field
  const handleAddTask = async () => {
    if (!taskDesc.trim() && !file) {
      toast.error("Please enter task description or upload a file");
      return;
    }

    if (!deadline) {
      toast.error("Please select a deadline");
      return;
    }

    try {
      const emp = employees.find((e) => e._id === taskEmpId);
      const updatedTask = Array.isArray(emp.task) ? [...emp.task] : [];

      const newTask = {
        description: taskDesc.trim(),
        file: file ? file.name : "",
        date: new Date(),
        deadline: deadline,
        status: "pending",
        progress: 0,
        updatedAt: new Date()
      };

      updatedTask.push(newTask);

      const form = new FormData();
      form.append("name", emp.name);
      form.append("password", emp.password);
      form.append("teamlead", emp.teamlead);
      form.append("task", JSON.stringify(updatedTask));
      form.append("docs", JSON.stringify(emp.docs || []));

      if (file) form.append("file", file);

      await axios.put(
        `http://localhost:9000/twp/updateemployee/${taskEmpId}`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      toast.success("Task added successfully!");
      setTaskEmpId(null);
      fetchEmployees();
    } catch (error) {
      console.error("Error adding task:", error);
      toast.error("Failed to add task");
    }
  };

  // Update task status
  const updateTaskStatus = async (employeeId, taskId, newStatus) => {
    setUpdating(true);
    try {
      console.log("Updating task status:", { employeeId, taskId, newStatus });
      
      await axios.put(
        `http://localhost:9000/twp/updatetaskstatus/${employeeId}`,
        {
          taskId,
          status: newStatus
        }
      );

      // Update local state immediately
      setEmployees(prev => prev.map(emp => {
        if (emp._id === employeeId) {
          return {
            ...emp,
            task: emp.task.map(task => 
              task._id === taskId ? { ...task, status: newStatus, updatedAt: new Date() } : task
            )
          };
        }
        return emp;
      }));

      toast.success("Task status updated!");
    } catch (error) {
      console.error("Error updating task status:", error);
      toast.error("Failed to update task status");
    } finally {
      setUpdating(false);
    }
  };

  // Update task progress
  const updateTaskProgress = async (employeeId, taskId, progress) => {
    setUpdating(true);
    try {
      console.log("Updating task progress:", { employeeId, taskId, progress });
      
      await axios.put(
        `http://localhost:9000/twp/updatetaskprogress/${employeeId}`,
        {
          taskId,
          progress: parseInt(progress)
        }
      );

      // Update local state immediately
      setEmployees(prev => prev.map(emp => {
        if (emp._id === employeeId) {
          return {
            ...emp,
            task: emp.task.map(task => 
              task._id === taskId ? { ...task, progress: parseInt(progress), updatedAt: new Date() } : task
            )
          };
        }
        return emp;
      }));

      toast.success("Task progress updated!");
    } catch (error) {
      console.error("Error updating task progress:", error);
      toast.error("Failed to update task progress");
    } finally {
      setUpdating(false);
    }
  };

  // Delete task
  const handleDeleteTask = async (employeeId, taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      try {
        await axios.put(`http://localhost:9000/twp/deletetask/${employeeId}`, {
          taskId,
        });
        toast.success("Task deleted successfully");
        fetchEmployees();
      } catch (error) {
        console.error(error);
        toast.error("Failed to delete task");
      }
    }
  };

  const clearSearch = () => {
    setSearchTerm("");
    setFilter("all");
    setSelectedTeamLead("all");
  };

  const exportToCSV = () => {
    const csvData = filteredEmployees.map((emp) => ({
      Name: emp.name,
      TeamLead: emp.teamlead,
      TotalTasks: emp.task?.length || 0,
      CompletedTasks: emp.task?.filter(t => t.status === 'completed').length || 0,
      PendingTasks: emp.task?.filter(t => t.status === 'pending').length || 0,
      AvgProgress: emp.task?.length > 0 
        ? Math.round(emp.task.reduce((sum, t) => sum + (t.progress || 0), 0) / emp.task.length)
        : 0,
      Status: emp.task?.length > 0 ? "Active" : "Inactive"
    }));

    const csvHeaders = Object.keys(csvData[0]).join(",");
    const csvRows = csvData.map((row) => Object.values(row).join(","));
    const csvContent = [csvHeaders, ...csvRows].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `employees_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Data exported to CSV!");
  };

  // Task stats with progress
  const getTaskStats = (emp) => {
    const tasks = emp.task || [];
    const completed = tasks.filter((t) => t.status === "completed").length;
    const pending = tasks.filter((t) => t.status === "pending" || t.status === "in-progress").length;
    const overdue = tasks.filter((t) => {
      if (t.deadline) {
        const dueDate = new Date(t.deadline);
        return t.status !== "completed" && dueDate < new Date();
      }
      return false;
    }).length;
    
    const totalProgress = tasks.length > 0 
      ? Math.round(tasks.reduce((sum, t) => sum + (t.progress || 0), 0) / tasks.length)
      : 0;

    return { 
      total: tasks.length, 
      completed, 
      pending, 
      overdue,
      avgProgress: totalProgress
    };
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) 
        ? "Invalid date" 
        : date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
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

  const getStatusColor = (status) => {
    const colors = {
      completed: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      "in-progress": "bg-blue-100 text-blue-800",
      overdue: "bg-red-100 text-red-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  // Get employee count per team lead
  const getTeamLeadStats = () => {
    const stats = {};
    filteredEmployees.forEach(emp => {
      const lead = emp.teamlead || 'Unassigned';
      if (!stats[lead]) {
        stats[lead] = {
          count: 0,
          totalTasks: 0,
          completedTasks: 0
        };
      }
      stats[lead].count++;
      stats[lead].totalTasks += emp.task?.length || 0;
      stats[lead].completedTasks += emp.task?.filter(t => t.status === 'completed').length || 0;
    });
    return stats;
  };

  return (
    <div className="emp-container">
      <div className="emp-header-section">
        <div className="header-left">
          <h1 className="emp-title">
            <User size={28} className="header-icon" />
            Employee Management
          </h1>
          <p className="emp-subtitle">Manage employee tasks and track progress</p>
          
          {/* Team Lead Stats Summary */}
          <div className="team-lead-summary">
            <Users size={16} />
            <span>
              Showing {filteredEmployees.length} employees under {selectedTeamLead === 'all' ? 'all team leads' : selectedTeamLead}
            </span>
          </div>
        </div>
        <div className="header-right">
          <button 
            className="refresh-btn"
            onClick={fetchEmployees}
            disabled={loading || updating}
          >
            <RefreshCw size={18} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </div>

      <div className="search-container">
        {/* Search Bar */}
        <div className="search-input-group">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or team lead..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm("")}>
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter Group */}
        <div className="filter-group">
          <Filter size={18} />
          <select
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Employees</option>
            <option value="withTasks">With Tasks</option>
            <option value="withoutTasks">Without Tasks</option>
            <option value="completedTasks">With Completed Tasks</option>
            <option value="overdueTasks">With Overdue Tasks</option>
          </select>
        </div>

        {/* Team Lead Filter */}
        <div className="filter-group">
          <Users size={18} />
          <select
            className="filter-select"
            value={selectedTeamLead}
            onChange={(e) => setSelectedTeamLead(e.target.value)}
          >
            <option value="all">All Team Leads</option>
            {teamLeads.map((lead, index) => (
              <option key={index} value={lead}>
                {lead} ({employees.filter(emp => emp.teamlead === lead).length} employees)
              </option>
            ))}
          </select>
        </div>

        {/* Export Button */}
        <button className="export-btn" onClick={exportToCSV}>
          <Download size={18} />
          Export CSV
        </button>

        {/* Clear Filters Button */}
        {(searchTerm || filter !== "all" || selectedTeamLead !== "all") && (
          <button className="clear-filters-btn" onClick={clearSearch}>
            <X size={16} />
            Clear Filters
          </button>
        )}
      </div>

      {/* Team Lead Filter Stats */}
      {selectedTeamLead !== "all" && (
        <div className="team-lead-stats">
          <h4>
            <Users size={18} />
            {selectedTeamLead} - Team Overview
          </h4>
          <div className="stats-cards-small">
            <div className="stat-card-small">
              <div className="stat-label">Total Employees</div>
              <div className="stat-value">
                {employees.filter(emp => emp.teamlead === selectedTeamLead).length}
              </div>
            </div>
            <div className="stat-card-small">
              <div className="stat-label">Total Tasks</div>
              <div className="stat-value">
                {employees
                  .filter(emp => emp.teamlead === selectedTeamLead)
                  .reduce((sum, emp) => sum + (emp.task?.length || 0), 0)}
              </div>
            </div>
            <div className="stat-card-small">
              <div className="stat-label">Completed Tasks</div>
              <div className="stat-value">
                {employees
                  .filter(emp => emp.teamlead === selectedTeamLead)
                  .reduce((sum, emp) => sum + (emp.task?.filter(t => t.status === 'completed').length || 0), 0)}
              </div>
            </div>
            <div className="stat-card-small">
              <div className="stat-label">Completion Rate</div>
              <div className="stat-value">
                {(() => {
                  const teamEmployees = employees.filter(emp => emp.teamlead === selectedTeamLead);
                  const totalTasks = teamEmployees.reduce((sum, emp) => sum + (emp.task?.length || 0), 0);
                  const completedTasks = teamEmployees.reduce((sum, emp) => sum + (emp.task?.filter(t => t.status === 'completed').length || 0), 0);
                  return totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}%` : 'N/A';
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="loading-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="loading-card">
              <div className="loading-animation"></div>
            </div>
          ))}
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="empty-state">
          <AlertCircle size={48} />
          <h3>No employees found</h3>
          <p>
            {searchTerm || filter !== "all" || selectedTeamLead !== "all" 
              ? "Try adjusting your filters or search term." 
              : "Add employees to get started."}
          </p>
          <button className="primary-btn" onClick={clearSearch}>
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="emp-grid">
          {filteredEmployees.map((emp) => {
            const stats = getTaskStats(emp);
            return (
              <div key={emp._id} className="emp-card">
                <div className="emp-card-header">
                  <div className="emp-avatar">
                    {emp.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="emp-info">
                    <h3 className="emp-name">{emp.name}</h3>
                    <p className="emp-teamlead">
                      <User size={14} />
                      Team Lead: {emp.teamlead}
                    </p>
                  </div>
                  <div className={`emp-status ${stats.total > 0 ? "active" : "inactive"}`}>
                    {stats.total > 0 ? "Active" : "Inactive"}
                  </div>
                </div>

                <div className="emp-details">
                  <div className="detail-item">
                    <span className="detail-label">Password:</span>
                    <span className="detail-value">{emp.password}</span>
                  </div>
                </div>

                {/* Task Stats */}
                <div className="task-stats-card">
                  <div className="stats-header">
                    <h4>Task Overview</h4>
                    <span className="total-badge">{stats.total} Tasks</span>
                  </div>
                  
                  {stats.total > 0 ? (
                    <>
                      <div className="stats-grid">
                        <div className="stat-item">
                          <div className="stat-icon completed">
                            <CheckCircle size={16} />
                          </div>
                          <div className="stat-content">
                            <div className="stat-value">{stats.completed}</div>
                            <div className="stat-label">Completed</div>
                          </div>
                        </div>
                        <div className="stat-item">
                          <div className="stat-icon pending">
                            <Clock size={16} />
                          </div>
                          <div className="stat-content">
                            <div className="stat-value">{stats.pending}</div>
                            <div className="stat-label">Pending</div>
                          </div>
                        </div>
                        <div className="stat-item">
                          <div className="stat-icon progress">
                            <TrendingUp size={16} />
                          </div>
                          <div className="stat-content">
                            <div className="stat-value">{stats.avgProgress}%</div>
                            <div className="stat-label">Avg Progress</div>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="overall-progress">
                        <div className="progress-header">
                          <span>Overall Progress</span>
                          <span>{stats.avgProgress}%</span>
                        </div>
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ 
                              width: `${stats.avgProgress}%`,
                              backgroundColor: getProgressColor(stats.avgProgress)
                            }}
                          ></div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="no-tasks-message">
                      <p>No tasks assigned yet</p>
                    </div>
                  )}
                </div>

                {/* Task List */}
                <div className="task-list-section">
                  <h4>Tasks ({stats.total})</h4>
                  <div className="task-list-container">
                    {emp.task?.length > 0 ? (
                      emp.task.map((task, index) => (
                        <div key={task._id || index} className="task-item">
                          <div className="task-header">
                            <div className="task-title">
                              <span>{task.description || "No description"}</span>
                              <span className={`task-status ${task.status}`}>
                                {task.status?.toUpperCase()}
                              </span>
                            </div>
                            <button
                              className="task-delete-btn"
                              onClick={() => handleDeleteTask(emp._id, task._id)}
                              disabled={updating}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          
                          {task.deadline && (
                            <div className="task-meta">
                              <Calendar size={12} />
                              <span>Due: {formatDate(task.deadline)}</span>
                            </div>
                          )}

                          {/* Task Progress */}
                          <div className="task-progress-section">
                            <div className="progress-info">
                              <span>Progress: {task.progress || 0}%</span>
                              <div className="progress-actions">
                                <select
                                  value={task.status || 'pending'}
                                  onChange={(e) => updateTaskStatus(emp._id, task._id, e.target.value)}
                                  className="status-select"
                                  disabled={updating}
                                >
                                  <option value="pending">Pending</option>
                                  <option value="in-progress">In Progress</option>
                                  <option value="completed">Completed</option>
                                </select>
                                
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  value={task.progress || 0}
                                  onChange={(e) => updateTaskProgress(emp._id, task._id, e.target.value)}
                                  className="progress-slider"
                                  disabled={updating}
                                />
                                <span className="progress-value">{task.progress || 0}%</span>
                              </div>
                            </div>
                            <div className="progress-bar-small">
                              <div 
                                className="progress-fill-small"
                                style={{ 
                                  width: `${task.progress || 0}%`,
                                  backgroundColor: getProgressColor(task.progress || 0)
                                }}
                              ></div>
                            </div>
                          </div>

                          {task.file && (
                            <div className="task-attachment">
                              <FileText size={12} />
                              <a
                                href={`http://localhost:9000/uploads/${task.file}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="file-link"
                              >
                                {task.file}
                              </a>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="no-tasks">
                        <p>No tasks assigned</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="emp-actions">
                  <button 
                    onClick={() => startEdit(emp)} 
                    className="action-btn edit-btn"
                    disabled={updating}
                  >
                    <Edit size={16} />
                    Edit
                  </button>
                  <button 
                    onClick={() => startTask(emp)} 
                    className="action-btn add-btn"
                    disabled={updating}
                  >
                    <Plus size={16} />
                    Add Task
                  </button>
                  <button 
                    onClick={() => handleDelete(emp._id)} 
                    className="action-btn delete-btn"
                    disabled={updating}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Employee Modal */}
      {editId && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Edit Employee</h3>
              <button onClick={() => setEditId(null)} className="modal-close">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  value={editData.name}
                  onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  placeholder="Enter full name"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  value={editData.password}
                  onChange={(e) => setEditData({ ...editData, password: e.target.value })}
                  placeholder="Enter password"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Team Lead</label>
                <select
                  value={editData.teamlead}
                  onChange={(e) => setEditData({ ...editData, teamlead: e.target.value })}
                  className="form-input"
                >
                  <option value="">Select Team Lead</option>
                  {teamLeads.map((lead, index) => (
                    <option key={index} value={lead}>{lead}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={handleRename} className="primary-btn">
                Save Changes
              </button>
              <button onClick={() => setEditId(null)} className="secondary-btn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {taskEmpId && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Add New Task</h3>
              <button onClick={() => setTaskEmpId(null)} className="modal-close">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Task Description</label>
                <textarea
                  maxLength={500}
                  placeholder="Describe the task in detail..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="form-textarea"
                  rows={4}
                />
                <div className="char-count">{taskDesc.length}/500 characters</div>
              </div>

              <div className="form-group">
                <label>Deadline</label>
                <div className="date-input-group">
                  <Calendar size={18} />
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Attach File (Optional)</label>
                <div className="file-upload-area">
                  <label className="file-upload-label">
                    <Upload size={18} />
                    <span>Choose File</span>
                    <input 
                      type="file" 
                      onChange={handleFileChange} 
                      className="file-input" 
                    />
                  </label>
                  {file && (
                    <div className="file-preview">
                      <div className="file-info">
                        <FileText size={16} />
                        <span className="file-name">{file.name}</span>
                        <span className="file-size">({(file.size / 1024).toFixed(2)} KB)</span>
                      </div>
                      <button onClick={removeFile} className="remove-file-btn">
                        <X size={16} />
                      </button>
                    </div>
                  )}
                  {filePreview && (
                    <div className="image-preview-container">
                      <img src={filePreview} alt="Preview" className="image-preview" />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button onClick={handleAddTask} className="primary-btn">
                Add Task
              </button>
              <button onClick={() => setTaskEmpId(null)} className="secondary-btn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;