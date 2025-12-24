import { useState, useEffect } from "react";
import axios from "axios";
import "../css/employee.css";
import { toast } from "react-toastify";

function AddEmployee() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [teamlead, setTeamlead] = useState(""); // will get from localStorage

  // Set team lead from localStorage when component mounts
  useEffect(() => {
    const storedTeamLead = localStorage.getItem("teamleadname") || "";
    setTeamlead(storedTeamLead);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !password || !teamlead) {
      toast.error("All fields are required!");
      return;
    }

    try {
      const res = await axios.post("http://localhost:9000/twp/addemployee", {
        name,
        password,
        teamlead,
      });

      toast.success("Employee added successfully!");
      setName("");
      setPassword("");
      // teamlead remains same
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add employee");
    }
  };

  return (
    <div className="add-employee-wrapper">
      <div className="add-employee-card">
        <h2>Add New Employee</h2>
        <p className="subtitle">Fill the form to register a new employee</p>

        <form className="employee-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Employee Name</label>
            <input
              type="text"
              placeholder="Enter employee name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Team Lead</label>
            <input
              type="text"
              value={teamlead}
              readOnly
            />
          </div>

          <button type="submit" className="submit-btn">
            Add Employee
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddEmployee;
