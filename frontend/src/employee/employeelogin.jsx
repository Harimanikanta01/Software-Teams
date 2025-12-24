import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../css/employee.css";

function EmployeeLogin() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:9000/twp/employeecheck", {
        name,
        password,
      });

      localStorage.setItem("employeetoken", res.data.token);
      navigate("/employeedashboard");
    } catch (err) {
      alert("Invalid employee credentials");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Employee Login</h2>
        <p className="subtitle">Welcome back! Please login to continue</p>

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label>Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default EmployeeLogin;
