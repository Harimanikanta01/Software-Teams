import "../src/css/App.css";
import { useState } from "react";
import {Link} from 'react-router-dom'

export default function App() {
  const [hoveredCard, setHoveredCard] = useState(null);
  const [hoveredCompany, setHoveredCompany] = useState(null);
  const [activeTab, setActiveTab] = useState("features");

console.log(import.meta.env.VITE_REACT_APP_URL)
  const roles = [
    {
      title: "Manager Login",
      desc: "Assign tasks, update calendar, monitor teams",
      icon: "📊",
      color: "#3b82f6",
      features: ["Team Overview", "Task Assignment", "Performance Analytics"],
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      link:"/managerlogin"
    },
    {
      title: "Employee Login",
      desc: "View daily tasks, submit ratings & updates",
      icon: "💼",
      color: "#10b981",
      features: ["Daily Tasks", "Time Tracking", "Submit Updates"],
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      link:'/employeelogin',
    },
    {
      
      title: "Team Leader Login",
      desc: "Verify employee tasks & manage reports",
      icon: "👨‍💼",
      color: "#f59e0b",
      features: ["Task Verification", "Team Reports", "Performance Review"],
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      link:"/teamleadlogin",
    },
  ];

  const companies = [
    { name: "Google", icon: "🔍", color: "#4285F4" },
    { name: "Microsoft", icon: "⚙️", color: "#00A4EF" },
    { name: "Apple", icon: "🍎", color: "#555555" },
    { name: "Amazon", icon: "📦", color: "#FF9900" },
    { name: "Meta", icon: "f", color: "#1877F2" },
    { name: "Tesla", icon: "⚡", color: "#E82127" },
  ];

  const features = [
    {
      icon: "⚡",
      title: "Lightning Fast",
      desc: "Real-time updates and instant notifications",
    },
    {
      icon: "🔒",
      title: "Secure",
      desc: "Enterprise-grade security with encryption",
    },
    {
      icon: "📱",
      title: "Mobile Ready",
      desc: "Works seamlessly on all devices",
    },
    {
      icon: "🤝",
      title: "Collaboration",
      desc: "Built for teamwork and communication",
    },
    {
      icon: "📊",
      title: "Analytics",
      desc: "Detailed insights and reporting tools",
    },
    {
      icon: "🎯",
      title: "Goal Tracking",
      desc: "Monitor progress and achievements",
    },
  ];

  const testimonials = [
    {
      name: "John Doe",
      role: "Project Manager",
      text: "This platform transformed how our team works together.",
      rating: 5,
    },
    {
      name: "Sarah Smith",
      role: "Team Lead",
      text: "Outstanding tool for team management and collaboration.",
      rating: 5,
    },
    {
      name: "Mike Johnson",
      role: "Employee",
      text: "Makes task tracking so much easier and transparent.",
      rating: 5,
    },
  ];

  const pricing = [
    {
      plan: "Starter",
      price: "$29",
      users: "Up to 10 users",
      features: ["Basic Tasks", "Team Chat", "Reports"],
    },
    {
      plan: "Professional",
      price: "$79",
      users: "Up to 50 users",
      features: [
        "All Starter +",
        "Advanced Analytics",
        "API Access",
        "Priority Support",
      ],
      popular: true,
    },
    {
      plan: "Enterprise",
      price: "Custom",
      users: "Unlimited users",
      features: ["Everything", "Dedicated Support", "Custom Integration"],
    },
  ];

  return (
    <div className="app-container">
      <div className="banner">
        <div className="banner-content">
          <span className="banner-emoji">🎉</span>
          <span>
            Welcome to Team Work Portal - Streamline Your Team's Productivity!
          </span>
        </div>
      </div>

      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo">TWP</div>
            <h1 className="main-title">Team Work Portal</h1>
          </div>
          <p className="tagline">
            Streamline your workflow • Enhance collaboration • Boost productivity
          </p>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <h2>Welcome to Your Workspace</h2>
          <p>Select your role to access your personalized dashboard</p>
          <div className="hero-decoration"></div>
        </div>
      </section>

      <section className="companies-section">
        <h3 className="companies-title">Trusted by Leading Companies</h3>
        <div className="companies-grid">
          {companies.map((company, index) => (
            <div
              key={index}
              className="company-card"
              onMouseEnter={() => setHoveredCompany(index)}
              onMouseLeave={() => setHoveredCompany(null)}
              style={{
                backgroundColor:
                  hoveredCompany === index ? company.color : "white",
                color: hoveredCompany === index ? "white" : "#333",
              }}
            >
              <div className="company-icon">{company.icon}</div>
              <div className="company-name">{company.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="cards-container">
        <h2 className="cards-title">Choose Your Role</h2>
        <div className="cards-grid">
          {roles.map((role, index) => (
            <div
              key={index}
              className="login-card"
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className="card-glow" style={{ background: role.gradient }}></div>
              <div className="card-content">
                <div className="card-icon" style={{ background: role.gradient }}>
                  {role.icon}
                </div>
                <h3 className="card-title">{role.title}</h3>
                <p className="card-desc">{role.desc}</p>

                <div className="card-features-wrapper">
                  {hoveredCard === index && (
                    <ul className="card-features">
                      {role.features.map((feature, i) => (
                        <li key={i}>
                          <span className="feature-icon">✓</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
<Link to={role.link} style={{ textDecoration: 'none' }}>
                <button
                  className="login-btn"
                  style={{ background: role.color }}
                >
                  Login Now
                </button></Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="features-section">
        <h2 className="features-title">Powerful Features</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon-large">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="testimonials-section">
        <h2 className="testimonials-title">What Our Users Say</h2>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <div className="stars">{"⭐".repeat(testimonial.rating)}</div>
              <p className="testimonial-text">"{testimonial.text}"</p>
              <div className="testimonial-author">
                <h4>{testimonial.name}</h4>
                <p>{testimonial.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pricing-section">
        <h2 className="pricing-title">Simple, Transparent Pricing</h2>
        <div className="pricing-grid">
          {pricing.map((plan, index) => (
            <div
              key={index}
              className={`pricing-card ${
                plan.popular ? "popular" : ""
              }`}
            >
              {plan.popular && <div className="popular-badge">POPULAR</div>}
              <h3 className="pricing-plan">{plan.plan}</h3>
              <div className="pricing-price">{plan.price}</div>
              <p className="pricing-users">{plan.users}</p>
              <ul className="pricing-features">
                {plan.features.map((feat, i) => (
                  <li key={i}>✓ {feat}</li>
                ))}
              </ul>
              <button
                className={`pricing-btn ${
                  plan.popular ? "popular-btn" : ""
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Transform Your Team?</h2>
        <p>Start your free trial today. No credit card required.</p>
        <button className="cta-btn">Start Free Trial</button>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>About Us</h4>
            <p>Empowering teams with seamless collaboration tools.</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <div className="footer-links">
              <a href="#privacy">Privacy</a>
              <a href="#terms">Terms</a>
              <a href="#support">Support</a>
              <a href="#docs">Documentation</a>
            </div>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>support@teamworkportal.com</p>
            <p>+1 (555) 123-4567</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 Team Work Portal. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
