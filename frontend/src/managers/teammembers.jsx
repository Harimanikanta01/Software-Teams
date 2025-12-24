import { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../css/managerdashboard.css";

function ManagerTeamLeads() {
  const [showForm, setShowForm] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [teamLeads, setTeamLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingLead, setEditingLead] = useState(null);

  const managername = localStorage.getItem("managername");
const res12=import.meta.env.VITE_REACT_APP_URL
  const fetchTeamLeads = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:9000/twp/getteamleads");
      const filteredLeads = res.data.filter(
        (lead) => lead.managername === managername
      );
      setTeamLeads(filteredLeads);
    } catch (err) {
      console.error("Error fetching team leads", err);
      toast.error("Failed to fetch team leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamLeads();
  }, []);

  const addTeamLead = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      await axios.post("http://localhost:9000/twp/teamleaddetails", {
        username: username.trim(),
        password,
        managername,
      });
      toast.success("Team Lead Added Successfully!");
      fetchTeamLeads();
      setUsername("");
      setPassword("");
      setShowForm(false);
    } catch (err) {
      console.error("Error adding team lead", err);
      toast.error(err.response?.data?.message || "Failed to add team lead");
    }
  };

  const deleteTeamLead = async (id) => {
    if (!window.confirm("Are you sure you want to delete this team lead?")) return;
    try {
      await axios.delete(`http://localhost:9000/twp/deleteteamlead/${id}`);
      toast.success("Team Lead Deleted Successfully!");
      fetchTeamLeads();
    } catch (err) {
      console.error("Error deleting team lead", err);
      toast.error("Failed to delete team lead");
    }
  };

  const updateTeamLead = async (id) => {
    if (!username.trim() && !password.trim()) {
      toast.error("Please update username or password");
      return;
    }

    try {
      await axios.put(`http://localhost:9000/twp/updateteamlead/${id}`, {
        username: username.trim() || undefined,
        password: password || undefined,
      });
      toast.success("Team Lead Updated Successfully!");
      fetchTeamLeads();
      setEditingLead(null);
      setUsername("");
      setPassword("");
    } catch (err) {
      console.error("Error updating team lead", err);
      toast.error(err.response?.data?.message || "Failed to update team lead");
    }
  };

  const filteredLeads = teamLeads.filter((lead) =>
    lead.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (username) => (username ? username[0].toUpperCase() : "?");

  return (
    <div className="teamlead-container">
      <ToastContainer 
        position="top-right" 
        autoClose={3000}
        hideProgressBar={false}
      />

      <div className="dashboard-wrapper">
        {/* Header */}
        <header className="teamlead-header">
          <div className="header-content">
            <h1>Team Leads</h1>
            <div className="manager-info">Manager: {managername}</div>
          </div>
          <button
            className="add-btn"
            onClick={() => {
              setShowForm(!showForm);
              setEditingLead(null);
              setUsername("");
              setPassword("");
            }}
          >
            {showForm ? "Cancel" : "+ Add Team Lead"}
          </button>
        </header>

        {/* Search */}
        <div className="search-container">
          <div className="search-bar">
            <input
              type="text"
              className="search-input"
              placeholder="Search team leads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                className="clear-search"
                onClick={() => setSearchQuery("")}
                title="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-value">{teamLeads.length}</div>
            <div className="stat-label">Total Leads</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{filteredLeads.length}</div>
            <div className="stat-label">Displayed</div>
          </div>
        </div>

        {/* Add Form */}
        {showForm && !editingLead && (
          <div className="form-container">
            <h3 className="form-header">Add New Team Lead</h3>
            <form onSubmit={addTeamLead}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Add Team Lead
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setUsername("");
                    setPassword("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
          </div>
        ) : (
          /* Team Leads Grid */
          <div className="teamlead-grid">
            {filteredLeads.length === 0 ? (
              <div className="empty-state">
                {searchQuery ? (
                  <p>No team leads found for "{searchQuery}"</p>
                ) : (
                  <p>No team leads added yet</p>
                )}
              </div>
            ) : (
              filteredLeads.map((lead) => (
                <div className="teamlead-card" key={lead._id}>
                  <div className="card-header">
                    <div className="avatar">
                      {getInitials(lead.username)}
                    </div>
                    <div className="user-info">
                  
                      Manager: {lead.managername}
                    </div>
                  </div>

                  <div className="lead-meta">
                   
                     <h3>LeadName:{lead.username}</h3>
                    password: {lead.password}
                  </div>

                  {editingLead === lead._id ? (
                    <div className="edit-form">
                      <div className="form-group">
                        <label>New Username</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Leave empty to keep current"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label>New Password</label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Leave empty to keep current"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                      </div>
                      <div className="form-actions">
                        <button
                          className="btn btn-success"
                          onClick={() => updateTeamLead(lead._id)}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={() => {
                            setEditingLead(null);
                            setUsername("");
                            setPassword("");
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="card-actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => {
                          setEditingLead(lead._id);
                          setUsername(lead.username);
                          setPassword("");
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => deleteTeamLead(lead._id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ManagerTeamLeads;