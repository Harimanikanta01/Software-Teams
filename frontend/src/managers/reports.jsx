import React, { useEffect, useState } from 'react';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import axios from 'axios';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Reports = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month'); // month, week, quarter

  useEffect(() => {
    fetchEmployeesData();
  }, []);

  const fetchEmployeesData = async () => {
    try {
      const response = await axios.get("http://localhost:9000/twp/employees");
      setEmployees(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching employees data:", error);
      setLoading(false);
    }
  };

  // Group employees by team lead
  const getTeamLeadStats = () => {
    const leadsMap = new Map();
    
    employees.forEach(emp => {
      const leadName = emp.teamlead || 'Unassigned';
      if (!leadsMap.has(leadName)) {
        leadsMap.set(leadName, {
          leadName,
          employeeCount: 0,
          completedTasks: 0,
          pendingTasks: 0,
          totalTasks: 0
        });
      }
      
      const leadStats = leadsMap.get(leadName);
      leadStats.employeeCount++;
      
      emp.task?.forEach(task => {
        leadStats.totalTasks++;
        if (task.status === 'completed') {
          leadStats.completedTasks++;
        } else {
          leadStats.pendingTasks++;
        }
      });
    });
    
    return Array.from(leadsMap.values());
  };

  // Calculate completion rates
  const getCompletionRates = () => {
    const leadsStats = getTeamLeadStats();
    return leadsStats.map(lead => ({
      leadName: lead.leadName,
      completionRate: lead.totalTasks > 0 ? 
        Math.round((lead.completedTasks / lead.totalTasks) * 100) : 0
    }));
  };

  // Get task status distribution
  const getTaskStatusData = () => {
    let completed = 0;
    let pending = 0;
    let inProgress = 0;
    
    employees.forEach(emp => {
      emp.task?.forEach(task => {
        if (task.status === 'completed') completed++;
        else if (task.status === 'in-progress') inProgress++;
        else pending++;
      });
    });
    
    return { completed, pending, inProgress };
  };

  // Get monthly trend data
  const getMonthlyTrendData = () => {
    const monthlyData = {};
    
    employees.forEach(emp => {
      emp.task?.forEach(task => {
        if (task.date) {
          const month = new Date(task.date).toLocaleDateString('en-US', { 
            month: 'short',
            year: '2-digit'
          });
          
          if (!monthlyData[month]) {
            monthlyData[month] = { completed: 0, total: 0 };
          }
          
          monthlyData[month].total++;
          if (task.status === 'completed') {
            monthlyData[month].completed++;
          }
        }
      });
    });
    
    // Convert to arrays for chart
    const months = Object.keys(monthlyData);
    const completionRates = months.map(month => {
      const data = monthlyData[month];
      return data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0;
    });
    
    return { months, completionRates };
  };

  // Chart data for team leads vs employees
  const teamLeadsChartData = {
    labels: getTeamLeadStats().map(lead => lead.leadName),
    datasets: [
      {
        label: 'Number of Employees',
        data: getTeamLeadStats().map(lead => lead.employeeCount),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      }
    ]
  };

  // Chart data for task completion rates
  const completionRateChartData = {
    labels: getCompletionRates().map(lead => lead.leadName),
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: getCompletionRates().map(lead => lead.completionRate),
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)',
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ],
        borderWidth: 1,
      }
    ]
  };

  // Chart data for task status distribution
  const taskStatusData = {
    labels: ['Completed', 'Pending', 'In Progress'],
    datasets: [
      {
        data: [
          getTaskStatusData().completed,
          getTaskStatusData().pending,
          getTaskStatusData().inProgress
        ],
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 99, 132, 0.6)',
          'rgba(255, 206, 86, 0.6)'
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 99, 132, 1)',
          'rgba(255, 206, 86, 1)'
        ],
        borderWidth: 1,
      }
    ]
  };

  // Chart data for monthly trends
  const monthlyTrendData = {
    labels: getMonthlyTrendData().months,
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: getMonthlyTrendData().completionRates,
        fill: false,
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1
      }
    ]
  };

  // Chart options
  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Team Leads Overview',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Employees'
        }
      }
    }
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Task Status Distribution',
      },
    },
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Monthly Completion Trend',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Completion Rate (%)'
        }
      }
    }
  };

  // Summary statistics
  const summaryStats = getTeamLeadStats().reduce((acc, lead) => {
    acc.totalEmployees += lead.employeeCount;
    acc.totalCompleted += lead.completedTasks;
    acc.totalPending += lead.pendingTasks;
    return acc;
  }, { totalEmployees: 0, totalCompleted: 0, totalPending: 0 });

  if (loading) {
    return <div className="reports-loading">Loading reports...</div>;
  }

  return (
    <div className="reports-container">
      <header className="reports-header">
        <h1>Performance Reports & Analytics</h1>
        <div className="time-range-selector">
          <button 
            className={timeRange === 'week' ? 'active' : ''}
            onClick={() => setTimeRange('week')}
          >
            Weekly
          </button>
          <button 
            className={timeRange === 'month' ? 'active' : ''}
            onClick={() => setTimeRange('month')}
          >
            Monthly
          </button>
          <button 
            className={timeRange === 'quarter' ? 'active' : ''}
            onClick={() => setTimeRange('quarter')}
          >
            Quarterly
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="summary-cards">
        <div className="summary-card">
          <h3>Total Team Leads</h3>
          <p>{getTeamLeadStats().length}</p>
        </div>
        <div className="summary-card">
          <h3>Total Employees</h3>
          <p>{summaryStats.totalEmployees}</p>
        </div>
        <div className="summary-card">
          <h3>Tasks Completed</h3>
          <p>{summaryStats.totalCompleted}</p>
        </div>
        <div className="summary-card">
          <h3>Tasks Pending</h3>
          <p>{summaryStats.totalPending}</p>
        </div>
      </section>

      {/* Charts Section */}
      <div className="charts-grid">
        <div className="chart-container">
          <h3>Team Leads vs Employees</h3>
          <Bar data={teamLeadsChartData} options={barChartOptions} />
        </div>
        
        <div className="chart-container">
          <h3>Task Status Distribution</h3>
          <Pie data={taskStatusData} options={pieChartOptions} />
        </div>
        
        <div className="chart-container">
          <h3>Completion Rate by Team Lead</h3>
          <Bar data={completionRateChartData} options={{
            ...barChartOptions,
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                title: {
                  display: true,
                  text: 'Completion Rate (%)'
                }
              }
            }
          }} />
        </div>
        
        <div className="chart-container">
          <h3>Monthly Performance Trend</h3>
          <Line data={monthlyTrendData} options={lineChartOptions} />
        </div>
      </div>

      {/* Detailed Table */}
      <section className="detailed-table">
        <h3>Team Lead Performance Details</h3>
        <table>
          <thead>
            <tr>
              <th>Team Lead</th>
              <th>Employees</th>
              <th>Total Tasks</th>
              <th>Completed</th>
              <th>Pending</th>
              <th>Completion Rate</th>
            </tr>
          </thead>
          <tbody>
            {getTeamLeadStats().map((lead, index) => (
              <tr key={index}>
                <td>{lead.leadName}</td>
                <td>{lead.employeeCount}</td>
                <td>{lead.totalTasks}</td>
                <td className="completed">{lead.completedTasks}</td>
                <td className="pending">{lead.pendingTasks}</td>
                <td>
                  <div className="completion-bar">
                    <div 
                      className="completion-fill"
                      style={{ width: `${lead.totalTasks > 0 ? 
                        Math.round((lead.completedTasks / lead.totalTasks) * 100) : 0}%` }}
                    ></div>
                    <span>
                      {lead.totalTasks > 0 ? 
                        Math.round((lead.completedTasks / lead.totalTasks) * 100) : 0}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Export Section */}
      <div className="export-section">
        <button className="export-btn">Export as PDF</button>
        <button className="export-btn">Export as CSV</button>
        <button className="export-btn" onClick={fetchEmployeesData}>
          Refresh Data
        </button>
      </div>
    </div>
  );
};

export default Reports;