import { useState } from "react";
import '../css/manager.css';
import axios from 'axios';
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Teamleadlogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:9000/twp/teamleadlogin", {
        username,
        password
      });
      if(response.data.token){
        localStorage.setItem("token", response.data.token);
        toast.success("Login successful!");
        navigate("/teamleaddashboard");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleLogin();
  };

  return (
    <div className="manager-wrapper">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="manager-card">
        <div className="manager-header">
          <h2>TeamLead Login</h2>
          <p>Access your TeamworkPortal dashboard</p>
        </div>
        <form className="manager-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-footer">
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? "Logging in..." : "Login as TeamLead"}
              <span className="btn-icon">→</span>
            </button>
            <a href="#" className="forgot-link">Forgot credentials?</a>
          </div>
        </form>
        <div className="manager-footer">
          <p>Need help? <a href="#">Contact Support</a></p>
        </div>
      </div>
    </div>
  );
}

export default Teamleadlogin;
