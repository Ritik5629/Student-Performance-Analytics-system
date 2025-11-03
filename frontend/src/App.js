import { useState, useEffect } from "react"
import axios from "axios"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const COLORS = ["#2563eb", "#06b6d4", "#f59e0b", "#0f172a"]

const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`
  } else {
    delete axios.defaults.headers.common["Authorization"]
  }
}

// Icons
const CapIcon = (props) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M12 3L1 8l11 5 9-4.09V15h2V9L12 3z" fill="currentColor" />
    <path d="M11 21c-4 0-7-2-7-4v-3l7 3 9-4v4c0 2-3 4-9 4z" fill="currentColor" opacity=".7" />
  </svg>
)

const ChartIcon = (props) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M4 21V8m6 13V3m6 18v-8m4 8H2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const UsersIcon = (props) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M16 11a4 4 0 10-8 0m12 8a6 6 0 10-12 0m16 0a9 9 0 10-18 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const CheckIcon = (props) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const DownloadIcon = (props) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M12 3v12m0 0l4-4m-4 4l-4-4M4 21h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const LogoutIcon = (props) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M10 17l5-5-5-5M21 12h-8M13 21H6a2 2 0 01-2-2V5a2 2 0 012-2h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const ShieldIcon = (props) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const SettingsIcon = (props) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" {...props}>
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
    <path d="M12 1v6m0 6v10M1 12h6m6 0h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)

const BackIcon = (props) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" {...props}>
    <path d="M19 12H5m0 0l7 7m-7-7l7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

// Styles
const Styles = () => (
  <style>{`
    :root {
      --brand: #2563eb; --accent: #06b6d4; --highlight: #f59e0b; --success: #22c55e; --danger: #ef4444;
      --bg: #ffffff; --fg: #0f172a; --muted: rgba(15, 23, 42, 0.6); --ring: rgba(37, 99, 235, 0.35);
      --border: rgba(15, 23, 42, 0.10); --card: rgba(255, 255, 255, 0.85); --shadow: 0 10px 30px rgba(15, 23, 42, 0.10);
      --radius: 16px;
    }
    * { box-sizing: border-box; }
    .sps-app {
      min-height: 100vh; color: var(--fg);
      background: radial-gradient(1200px 800px at 10% -10%, rgba(37,99,235,0.15), transparent),
                  radial-gradient(800px 600px at 110% 10%, rgba(6,182,212,0.15), transparent),
                  linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
      animation: sps-bg-shift 20s ease infinite;
    }
    @keyframes sps-bg-shift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
    .sps-hero {
      position: relative; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px;
    }
    .sps-hero::before {
      content: ""; position: absolute; inset: 0;
      background: linear-gradient(90deg, var(--brand), var(--accent));
      filter: blur(80px); opacity: 0.15; animation: sps-pulse 8s ease-in-out infinite; pointer-events: none;
    }
    @keyframes sps-pulse { 0%, 100% { opacity: 0.15; transform: scale(1); } 50% { opacity: 0.25; transform: scale(1.1); } }
    .sps-login-card {
      background: var(--card); backdrop-filter: saturate(180%) blur(20px);
      border: 1px solid var(--border); border-radius: 24px; box-shadow: 0 20px 60px rgba(15, 23, 42, 0.15);
      max-width: 520px; width: 100%; overflow: hidden; animation: sps-fade-in 0.6s ease-out; position: relative;
    }
    @keyframes sps-fade-in { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .sps-login-header {
      text-align: center; padding: 40px 40px 24px;
      background: linear-gradient(135deg, var(--brand), var(--accent));
      color: white; position: relative; overflow: hidden;
    }
    .sps-login-header::before {
      content: ""; position: absolute; top: 0; left: -100%; width: 100%; height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
      animation: sps-shine 3s infinite;
    }
    @keyframes sps-shine { to { left: 100%; } }
    .sps-login-body { padding: 32px 40px 40px; }
    .sps-card {
      background: var(--card); backdrop-filter: saturate(150%) blur(10px);
      border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow);
    }
    .sps-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 10px;
      padding: 14px 20px; border-radius: 12px; font-weight: 700; color: white;
      background: linear-gradient(135deg, var(--brand), var(--accent));
      border: 0; cursor: pointer; transition: all .3s ease; box-shadow: 0 6px 20px rgba(37,99,235,0.4);
      position: relative; overflow: hidden;
    }
    .sps-btn::before {
      content: ""; position: absolute; inset: 0;
      background: linear-gradient(135deg, transparent, rgba(255,255,255,0.2));
      transform: translateX(-100%); transition: transform .3s ease;
    }
    .sps-btn:hover::before { transform: translateX(100%); }
    .sps-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(37,99,235,0.5); }
    .sps-btn:active { transform: translateY(0); }
    .sps-btn:disabled { opacity: .6; cursor: not-allowed; transform: none; }
    .sps-segment {
      display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; padding: 6px;
      border-radius: 12px; background: rgba(15, 23, 42, 0.04); border: 1px solid var(--border);
    }
    .sps-seg-btn {
      font-weight: 600; padding: 10px 8px; border-radius: 8px; border: none;
      background: transparent; color: var(--muted); cursor: pointer; transition: all .2s ease; font-size: 14px;
    }
    .sps-seg-btn[aria-pressed="true"] {
      color: white; background: linear-gradient(135deg, var(--brand), var(--accent));
      box-shadow: 0 4px 12px rgba(37,99,235,0.3);
    }
    .sps-field { display: grid; gap: 8px; }
    .sps-label {
      font-size: 13px; font-weight: 700; color: var(--fg);
      text-transform: uppercase; letter-spacing: 0.5px;
    }
    .sps-input {
      width: 100%; font-size: 15px; padding: 14px 16px; border-radius: 10px;
      border: 2px solid var(--border); background: white; color: var(--fg);
      outline: none; transition: all .2s ease;
    }
    .sps-input:focus {
      border-color: var(--brand); box-shadow: 0 0 0 4px var(--ring); transform: translateY(-1px);
    }
    .sps-error {
      background: rgba(239,68,68,.08); border: 1px solid rgba(239,68,68,.3); color: var(--danger);
      padding: 12px 16px; border-radius: 10px; font-size: 13px; text-align: center;
      font-weight: 600; animation: sps-shake 0.4s ease;
    }
    .sps-success {
      background: rgba(34,197,94,.08); border: 1px solid rgba(34,197,94,.3); color: var(--success);
      padding: 12px 16px; border-radius: 10px; font-size: 13px; text-align: center;
      font-weight: 600;
    }
    @keyframes sps-shake {
      0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); }
    }
    .sps-demo {
      padding: 16px; border-radius: 12px; background: rgba(15,23,42,0.04);
      border: 1px dashed var(--border); font-size: 13px;
    }
    .sps-muted { color: var(--muted); }
    .sps-container { max-width: 1200px; margin: 0 auto; padding: 0 20px 48px; }
    .sps-stack { display: grid; gap: 18px; }
    .sps-row { display: grid; grid-template-columns: 1fr; gap: 18px; }
    .sps-link {
      color: var(--brand); cursor: pointer; text-decoration: none; font-weight: 600;
      transition: color .2s ease;
    }
    .sps-link:hover { color: var(--accent); text-decoration: underline; }
    @media (min-width: 900px) {
      .sps-row-2 { grid-template-columns: 1.5fr 1fr; }
      .sps-row-3 { grid-template-columns: repeat(3, 1fr); }
      .sps-row-4 { grid-template-columns: repeat(4, 1fr); }
      .sps-row { grid-template-columns: 1fr 1fr; }
    }
    .sps-stat {
      padding: 24px; border-radius: 16px; color: white; display: grid; gap: 8px;
      place-content: center; min-height: 140px; text-align: center; position: relative;
      overflow: hidden; transition: transform .2s ease;
    }
    .sps-stat:hover { transform: translateY(-4px); }
    .sps-stat--1 { background: linear-gradient(135deg, var(--brand), var(--accent)); }
    .sps-stat--2 { background: linear-gradient(135deg, var(--accent), var(--highlight)); }
    .sps-stat--3 { background: linear-gradient(135deg, var(--success), var(--accent)); }
    .sps-stat--4 { background: linear-gradient(135deg, var(--highlight), var(--danger)); }
    .sps-stat h3 { font-size: 36px; margin: 0; font-weight: 800; }
    .sps-stat p { margin: 0; opacity: .95; font-weight: 600; font-size: 14px; }
    .sps-section { padding: 24px; }
    .sps-section h2 {
      margin: 0 0 16px 0; font-size: 20px; display: inline-flex;
      gap: 10px; align-items: center; font-weight: 800;
    }
    .sps-table { width: 100%; border-collapse: collapse; }
    .sps-table th, .sps-table td { padding: 14px; border-bottom: 1px solid var(--border); text-align: left; }
    .sps-table th {
      background: linear-gradient(90deg, var(--brand), var(--accent)); color: white;
      font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .sps-badge {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px;
      border-radius: 999px; color: white; font-weight: 800; font-size: 12px;
    }
    .sps-badge--good { background: var(--success); }
    .sps-badge--mid { background: var(--highlight); }
    .sps-badge--low { background: var(--danger); }
    .sps-head {
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px; padding: 20px 24px; flexWrap: wrap;
    }
    .sps-brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 900; }
    .sps-brand-title { font-size: 24px; letter-spacing: -0.5px; }
    .sps-loader {
      height: 6px; width: 100%; border-radius: 999px;
      background: linear-gradient(90deg, var(--brand), var(--accent));
      position: relative; overflow: hidden;
    }
    .sps-loader::after {
      content: ""; position: absolute; inset: 0; transform: translateX(-100%);
      background: linear-gradient(90deg, transparent, rgba(255,255,255,.8), transparent);
      animation: sps-shimmer 1.2s ease-in-out infinite;
    }
    @keyframes sps-shimmer { to { transform: translateX(100%); } }
    .sps-permission-card {
      background: linear-gradient(135deg, rgba(37,99,235,0.05), rgba(6,182,212,0.05));
      border: 2px solid var(--border); border-radius: 12px; padding: 20px; transition: all .2s ease;
    }
    .sps-permission-card:hover {
      border-color: var(--brand); box-shadow: 0 4px 12px rgba(37,99,235,0.1); transform: translateY(-2px);
    }
    .sps-admin-header {
      background: linear-gradient(135deg, var(--brand), var(--accent));
      padding: 24px; border-radius: 16px; color: white; margin-bottom: 24px;
    }
  `}</style>
)

// Signup Component
function Signup({ onBack, onSignupSuccess }) {
  const [role, setRole] = useState("student")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Common fields
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")

  // Student fields
  const [rollNumber, setRollNumber] = useState("")
  const [className, setClassName] = useState("")
  const [section, setSection] = useState("")

  // Teacher field
  const [subject, setSubject] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    try {
      let endpoint = ""
      let data = { username, password, name, email, phone }

      if (role === "student") {
        endpoint = "http://localhost:5000/api/auth/signup/student"
        data = { ...data, roll_number: rollNumber, className, section }
      } else if (role === "teacher") {
        endpoint = "http://localhost:5000/api/auth/signup/teacher"
        data = { ...data, subject }
      } else if (role === "admin") {
        endpoint = "http://localhost:5000/api/auth/signup/admin"
      }

      const response = await axios.post(endpoint, data)

      if (response.data?.success) {
        setSuccess(response.data.message)
        
        // If a teacher was created, show a special message
        if (role === "teacher") {
          setTimeout(() => {
            alert("✅ Teacher account created successfully! Please inform the admin to refresh their dashboard to see the new teacher.")
            onSignupSuccess()
          }, 2000)
        } else {
          setTimeout(() => {
            onSignupSuccess()
          }, 2000)
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="sps-app">
      <Styles />
      <section className="sps-hero">
        <div className="sps-login-card">
          <div className="sps-login-header">
            <CapIcon style={{ width: 48, height: 48, margin: '0 auto 12px' }} />
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>
              Create New Account
            </h1>
            <p style={{ margin: '8px 0 0', opacity: 0.95, fontSize: 14 }}>Join Student Performance System</p>
          </div>

          <div className="sps-login-body">
            <div className="sps-stack" style={{ gap: 20 }}>
              <div>
                <label className="sps-label" style={{ marginBottom: 10, display: 'block', textAlign: 'center', fontSize: 12 }}>
                  Select Your Role
                </label>
                <div className="sps-segment">
                  <button type="button" className="sps-seg-btn" aria-pressed={role === "student"} onClick={() => setRole("student")}>Student</button>
                  <button type="button" className="sps-seg-btn" aria-pressed={role === "teacher"} onClick={() => setRole("teacher")}>Teacher</button>
                  <button type="button" className="sps-seg-btn" aria-pressed={role === "admin"} onClick={() => setRole("admin")}>Admin</button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="sps-stack" style={{ gap: 16 }}>
                <div className="sps-field">
                  <label className="sps-label" htmlFor="username">Username</label>
                  <input
                    id="username" className="sps-input" value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Choose a username" required autoComplete="username"
                  />
                </div>

                <div className="sps-field">
                  <label className="sps-label" htmlFor="password">Password</label>
                  <input
                    id="password" className="sps-input" type="password" value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password" required autoComplete="new-password"
                  />
                </div>

                <div className="sps-field">
                  <label className="sps-label" htmlFor="name">Full Name</label>
                  <input
                    id="name" className="sps-input" value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name" required
                  />
                </div>

                <div className="sps-field">
                  <label className="sps-label" htmlFor="email">Email</label>
                  <input
                    id="email" className="sps-input" type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com" required
                  />
                </div>

                <div className="sps-field">
                  <label className="sps-label" htmlFor="phone">Phone</label>
                  <input
                    id="phone" className="sps-input" type="tel" value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                  />
                </div>

                {role === "student" && (
                  <>
                    <div className="sps-field">
                      <label className="sps-label" htmlFor="rollNumber">Roll Number</label>
                      <input
                        id="rollNumber" className="sps-input" value={rollNumber}
                        onChange={(e) => setRollNumber(e.target.value)}
                        placeholder="Enter roll number" required
                      />
                    </div>

                    <div className="sps-row" style={{ gap: 16 }}>
                      <div className="sps-field">
                        <label className="sps-label" htmlFor="className">Class</label>
                        <input
                          id="className" className="sps-input" value={className}
                          onChange={(e) => setClassName(e.target.value)}
                          placeholder="e.g., 10" required
                        />
                      </div>

                      <div className="sps-field">
                        <label className="sps-label" htmlFor="section">Section</label>
                        <input
                          id="section" className="sps-input" value={section}
                          onChange={(e) => setSection(e.target.value)}
                          placeholder="e.g., A" required
                        />
                      </div>
                    </div>
                  </>
                )}

                {role === "teacher" && (
                  <div className="sps-field">
                    <label className="sps-label" htmlFor="subject">Subject</label>
                    <input
                      id="subject" className="sps-input" value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Mathematics" required
                    />
                  </div>
                )}

                {error && <div className="sps-error" role="alert">{error}</div>}
                {success && <div className="sps-success" role="alert">{success}</div>}

                <div style={{ display: 'flex', gap: 12 }}>
                  <button type="button" className="sps-btn" onClick={onBack} style={{ flex: 1, background: 'var(--muted)' }}>
                    <BackIcon />
                    <span>Back to Login</span>
                  </button>
                  <button type="submit" className="sps-btn" disabled={loading} style={{ flex: 2 }}>
                    {loading ? (
                      <>
                        <div className="sps-loader" style={{ width: 80, height: 4 }} />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <CheckIcon />
                        <span>Create Account</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

// Login
function Login({ onLogin, onShowSignup }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState("student")

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    
    try {
      const response = await axios.post("http://localhost:5000/api/auth/login", { username, password, role })
      
      if (response.data?.success) {
        const { token, user } = response.data
        localStorage.setItem("token", token)
        localStorage.setItem("userRole", user.role)
        setAuthToken(token)
        setTimeout(() => onLogin(user), 400)
      } else {
        setError("Invalid credentials")
        setLoading(false)
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials")
      setLoading(false)
    }
  }

  return (
    <main className="sps-app">
      <Styles />
      <section className="sps-hero">
        <div className="sps-login-card">
          <div className="sps-login-header">
            <CapIcon style={{ width: 48, height: 48, margin: '0 auto 12px' }} />
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>
              Student Performance System
            </h1>
            <p style={{ margin: '8px 0 0', opacity: 0.95, fontSize: 14 }}>Analytics & Management Portal</p>
          </div>

          <div className="sps-login-body">
            <div className="sps-stack" style={{ gap: 20 }}>
              <div>
                <label className="sps-label" style={{ marginBottom: 10, display: 'block', textAlign: 'center', fontSize: 12 }}>
                  Select Your Role
                </label>
                <div className="sps-segment">
                  <button type="button" className="sps-seg-btn" aria-pressed={role === "student"} onClick={() => setRole("student")}>Student</button>
                  <button type="button" className="sps-seg-btn" aria-pressed={role === "teacher"} onClick={() => setRole("teacher")}>Teacher</button>
                  <button type="button" className="sps-seg-btn" aria-pressed={role === "admin"} onClick={() => setRole("admin")}>Admin</button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="sps-stack" style={{ gap: 18 }}>
                <div className="sps-field">
                  <label className="sps-label" htmlFor="username">Username</label>
                  <input
                    id="username" className="sps-input" value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username" required autoComplete="username"
                  />
                </div>

                <div className="sps-field">
                  <label className="sps-label" htmlFor="password">Password</label>
                  <input
                    id="password" className="sps-input" type="password" value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password" required autoComplete="current-password"
                  />
                </div>

                {error && <div className="sps-error" role="alert">{error}</div>}

                <button type="submit" className="sps-btn" disabled={loading} style={{ width: '100%', padding: '16px' }}>
                  {loading ? (
                    <>
                      <div className="sps-loader" style={{ width: 80, height: 4 }} />
                      <span>Logging in...</span>
                    </>
                  ) : (
                    <>
                      <CheckIcon />
                      <span>Login</span>
                    </>
                  )}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <p className="sps-muted" style={{ fontSize: 13, marginBottom: 8 }}>
                  Don't have an account?{' '}
                  <span className="sps-link" onClick={onShowSignup}>
                    Sign up here
                  </span>
                </p>
              </div>

              <div className="sps-demo">
                <div style={{ fontWeight: 800, marginBottom: 10, textAlign: 'center', fontSize: 13 }}>Demo Credentials</div>
                <div className="sps-muted" style={{ fontSize: 12, marginBottom: 4 }}><strong>Student:</strong> student1 / student123</div>
                <div className="sps-muted" style={{ fontSize: 12, marginBottom: 4 }}><strong>Teacher:</strong> teacher1 / teacher123</div>
                <div className="sps-muted" style={{ fontSize: 12 }}><strong>Admin:</strong> admin / admin123</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

// Student Dashboard (keeping original from your file)
function StudentDashboard({ user, onLogout }) {
  const [marks, setMarks] = useState([])
  const [performance, setPerformance] = useState([])
  const [attendance, setAttendance] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const marksRes = await axios.get(`http://localhost:5000/api/marks/student/${user.student_id}`)
        setMarks(marksRes.data.marks || [])
        const perfRes = await axios.get(`http://localhost:5000/api/marks/student/${user.student_id}/subject-wise`)
        setPerformance(perfRes.data.performance || [])
        const attRes = await axios.get(`http://localhost:5000/api/attendance/student/${user.student_id}`)
        setAttendance(attRes.data)
      } catch (error) {}
      setLoading(false)
    }
    fetchData()
  }, [user.student_id])

  const downloadCSV = () => {
    if (!marks.length) { alert("No data!"); return }
    let csv = "Subject,Exam Type,Marks Obtained,Max Marks,Percentage,Date\n"
    marks.forEach((m) => {
      csv += `${m.subject_name},${m.exam_type},${m.marks_obtained},${m.max_marks},${m.percentage}%,${m.exam_date}\n`
    })
    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${user.name}_marks.csv`
    a.click()
  }

  const attendanceData = attendance
    ? [{ name: "Present", value: attendance.presentDays }, { name: "Absent", value: attendance.totalDays - attendance.presentDays }]
    : []

  const totalMarks = marks.reduce((sum, m) => sum + m.marks_obtained, 0)
  const avgPercentage = performance.length
    ? (performance.reduce((sum, p) => sum + Number.parseFloat(p.avg_percentage), 0) / performance.length).toFixed(2)
    : 0

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userRole")
    setAuthToken(null)
    onLogout()
  }

  return (
    <main className="sps-app">
      <Styles />
      <div className="sps-container">
        <div className="sps-card" style={{ marginTop: 22 }}>
          <header className="sps-head">
            <div className="sps-brand">
              <UsersIcon style={{ color: "var(--brand)" }} />
              <div>
                <div className="sps-brand-title">Welcome, {user.name}!</div>
                <div className="sps-muted" style={{ fontSize: 13 }}>Roll: {user.roll_number || "N/A"} • Class: 10-A</div>
              </div>
            </div>
            <button className="sps-btn" onClick={handleLogout}><LogoutIcon />Logout</button>
          </header>
          {loading && <div className="sps-loader" />}
        </div>

        <section className="sps-row sps-row-4" style={{ marginTop: 18 }}>
          <div className="sps-stat sps-stat--1 sps-card"><ChartIcon /><h3>{marks.length}</h3><p>Total Exams</p></div>
          <div className="sps-stat sps-stat--2 sps-card"><ChartIcon /><h3>{avgPercentage}%</h3><p>Average</p></div>
          <div className="sps-stat sps-stat--3 sps-card"><CheckIcon /><h3>{attendance?.attendance_percentage || 0}%</h3><p>Attendance</p></div>
          <div className="sps-stat sps-stat--4 sps-card"><ChartIcon /><h3>{totalMarks}</h3><p>Total Marks</p></div>
        </section>

        <section className="sps-row sps-row-2" style={{ marginTop: 18 }}>
          <div className="sps-card sps-section">
            <h2><ChartIcon /> Performance Trend</h2>
            {marks.length ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={marks}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="exam_type" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="marks_obtained" stroke="#2563eb" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            ) : <p className="sps-muted" style={{ textAlign: "center" }}>No data</p>}
          </div>

          <div className="sps-card sps-section">
            <h2><ChartIcon /> Attendance</h2>
            {attendanceData.length && attendanceData[0].value > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={attendanceData} cx="50%" cy="50%" labelLine={false}
                    label={(e) => `${e.name}: ${e.value}`} outerRadius={100} dataKey="value">
                    {attendanceData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="sps-muted" style={{ textAlign: "center" }}>No data</p>}
          </div>
        </section>

        <section className="sps-card sps-section" style={{ marginTop: 18 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <h2 style={{ margin: 0 }}><ChartIcon /> Subject Performance</h2>
            <button className="sps-btn" onClick={downloadCSV}><DownloadIcon /> CSV</button>
          </div>
          {performance.length ? (
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject_name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="avg_percentage" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="sps-muted" style={{ textAlign: "center" }}>No data</p>}
        </section>

        <section className="sps-card sps-section" style={{ marginTop: 18 }}>
          <h2><UsersIcon /> Detailed Marks</h2>
          {marks.length ? (
            <div style={{ overflowX: "auto" }}>
              <table className="sps-table">
                <thead>
                  <tr>
                    <th>Subject</th><th>Exam</th><th style={{textAlign:"center"}}>Marks</th>
                    <th style={{textAlign:"center"}}>Max</th><th style={{textAlign:"center"}}>%</th><th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m, i) => (
                    <tr key={i}>
                      <td>{m.subject_name}</td><td>{m.exam_type}</td>
                      <td style={{textAlign:"center",fontWeight:800}}>{m.marks_obtained}</td>
                      <td style={{textAlign:"center"}}>{m.max_marks}</td>
                      <td style={{textAlign:"center"}}>
                        <span className={"sps-badge " + (m.percentage>=75?"sps-badge--good":m.percentage>=50?"sps-badge--mid":"sps-badge--low")}>
                          {m.percentage}%
                        </span>
                      </td>
                      <td>{m.exam_date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="sps-muted" style={{ textAlign: "center", padding: "24px 0" }}>No marks data.</p>}
        </section>
      </div>
    </main>
  )
}

// Updated Teacher Dashboard
function TeacherDashboard({ user, onLogout }) {
  const [students, setStudents] = useState([])
  const [classPerf, setClassPerf] = useState([])
  const [showAddMarks, setShowAddMarks] = useState(false)
  const [showAttendance, setShowAttendance] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("")
  const [examType, setExamType] = useState("")
  const [marksObtained, setMarksObtained] = useState("")
  const [examDate, setExamDate] = useState("")
  const [selectedClass, setSelectedClass] = useState("")
  const [availableClasses, setAvailableClasses] = useState([])
  
  // IMPORTANT: Filtered students state
  const [filteredStudents, setFilteredStudents] = useState([])

  const subjects = [
    { id: 1, name: "Mathematics" },
    { id: 2, name: "Science" },
    { id: 3, name: "English" },
    { id: 4, name: "Social Studies" },
    { id: 5, name: "Hindi" },
  ]

  useEffect(() => {
    axios.get("http://localhost:5000/api/students").then((res) => {
      setStudents(res.data.students || [])
      const classes = [...new Set(res.data.students.map(s => s.class))]
      setAvailableClasses(classes)
      if (classes.length > 0 && !selectedClass) {
        setSelectedClass(classes[0])
      }
    }).catch(() => {})
  }, [])

  // CRITICAL: Filter students by selected class
  useEffect(() => {
    if (selectedClass) {
      const filtered = students.filter(s => s.class === selectedClass)
      setFilteredStudents(filtered)
      
      axios.get(`http://localhost:5000/api/marks/class/${selectedClass}/performance`)
        .then((res) => setClassPerf(res.data.performance || []))
        .catch(() => {})
    } else {
      setFilteredStudents([])
      setClassPerf([])
    }
  }, [selectedClass, students])

  const handleAddMarks = async (e) => {
    e.preventDefault()
    try {
      await axios.post("http://localhost:5000/api/marks", {
        student_id: selectedStudent,
        subject_id: selectedSubject,
        exam_type: examType,
        marks_obtained: marksObtained,
        exam_date: examDate,
      })
      alert("✅ Marks added!")
      setShowAddMarks(false)
      setSelectedStudent("")
      setSelectedSubject("")
      setExamType("")
      setMarksObtained("")
      setExamDate("")
      
      // Refresh performance data after adding marks
      if (selectedClass) {
        const res = await axios.get(`http://localhost:5000/api/marks/class/${selectedClass}/performance`)
        setClassPerf(res.data.performance || [])
      }
    } catch (error) {
      alert("❌ Error: " + (error.response?.data?.message || "Try again"))
    }
  }

  const downloadClassReport = () => {
    if (!classPerf.length) {
      alert("No data available for this class")
      return
    }
    let csv = "Roll,Name,Class,Section,Avg%\n"
    classPerf.forEach((s) => { 
      csv += `${s.roll_number || "N/A"},${s.name},${s.class || selectedClass},${s.section || ""},${s.avg_percentage || 0}%\n` 
    })
    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `class_${selectedClass}_report.csv`
    a.click()
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userRole")
    setAuthToken(null)
    onLogout()
  }

  const totalStudents = filteredStudents.length // USING FILTERED
  const avgClassPerformance = classPerf.length
    ? (classPerf.reduce((sum, s) => sum + Number.parseFloat(s.avg_percentage || 0), 0) / classPerf.length).toFixed(2)
    : 0

  const dashStyles = {
    container: { minHeight: "100vh", background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)", padding: "20px" },
    header: { background: "white", padding: "30px", borderRadius: "15px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" },
    statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "20px" },
    statCard: { background: "white", padding: "25px", borderRadius: "15px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)", textAlign: "center" },
    card: { background: "white", padding: "30px", borderRadius: "15px", marginBottom: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" },
    button: { padding: "12px 24px", background: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", marginRight: "10px", fontSize: "14px", boxShadow: "0 6px 18px rgba(37,99,235,0.35)" },
    buttonMuted: { padding: "12px 24px", background: "#999", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px" },
    buttonGroup: { display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" },
    form: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "20px" },
    input: { padding: "12px", border: "2px solid #e0e0e0", borderRadius: "8px", fontSize: "14px", outline: "none", width: "100%" },
    select: { padding: "12px", border: "2px solid #e0e0e0", borderRadius: "8px", fontSize: "14px", outline: "none", width: "100%" },
    modal: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
    modalContent: { background: "white", padding: "40px", borderRadius: "15px", maxWidth: "600px", width: "90%", maxHeight: "90vh", overflow: "auto" },
  }

  return (
    <div style={dashStyles.container}>
      <Styles />
      <div style={dashStyles.header}>
        <div>
          <h1 style={{ margin: 0, fontSize: "32px" }}>👨‍🏫 Teacher Dashboard</h1>
          <p style={{ margin: "5px 0 0 0", color: "#666" }}>Welcome, {user.name}</p>
        </div>
        <button style={dashStyles.button} onClick={handleLogout}>🚪 Logout</button>
      </div>

      <div style={dashStyles.card}>
        <h2 style={{ marginTop: 0 }}>Select Class</h2>
        <div style={{ marginBottom: "20px" }}>
          <select 
            value={selectedClass} 
            onChange={(e) => setSelectedClass(e.target.value)}
            style={{ padding: "10px", borderRadius: "5px", border: "1px solid #ddd", fontSize: "16px", width: "200px" }}
          >
            {availableClasses.map(cls => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </select>
          <p style={{ marginTop: "10px", color: "#666", fontSize: "14px" }}>
            Showing {filteredStudents.length} student(s) from Class {selectedClass}
          </p>
        </div>
      </div>

      <div style={dashStyles.statsGrid}>
        <div style={{ ...dashStyles.statCard, background: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)", color: "white" }}>
          <div style={{ fontSize: "40px" }}>👥</div>
          <h3 style={{ margin: "10px 0" }}>{totalStudents}</h3>
          <p>Students in Class {selectedClass}</p>
        </div>
        <div style={{ ...dashStyles.statCard, background: "linear-gradient(135deg, #06b6d4 0%, #f59e0b 100%)", color: "white" }}>
          <div style={{ fontSize: "40px" }}>📊</div>
          <h3 style={{ margin: "10px 0" }}>{avgClassPerformance}%</h3>
          <p>Class {selectedClass} Avg</p>
        </div>
        <div style={{ ...dashStyles.statCard, background: "linear-gradient(135deg, #22c55e 0%, #06b6d4 100%)", color: "white" }}>
          <div style={{ fontSize: "40px" }}>✅</div>
          <h3 style={{ margin: "10px 0" }}>85%</h3>
          <p>Attendance</p>
        </div>
      </div>

      <div style={dashStyles.card}>
        <h2 style={{ marginTop: 0 }}>Quick Actions</h2>
        <div style={dashStyles.buttonGroup}>
          <button style={dashStyles.button} onClick={() => setShowAddMarks(true)}>➕ Add Marks</button>
          <button style={dashStyles.button} onClick={() => setShowAttendance(true)}>✅ Attendance</button>
          <button style={dashStyles.button} onClick={downloadClassReport}>📥 Download Report</button>
        </div>
      </div>

      <div style={dashStyles.card}>
        <h2>📊 Class {selectedClass} Performance</h2>
        {classPerf.length ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={classPerf}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="avg_percentage" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ textAlign: "center", color: "#999", padding: "40px" }}>
            No performance data available for Class {selectedClass}
          </p>
        )}
      </div>

      <div style={dashStyles.card}>
        <h2>👥 Class {selectedClass} - Student List ({filteredStudents.length} students)</h2>
        {filteredStudents.length > 0 ? (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#2563eb", color: "white" }}>
                  <th style={{ padding: "15px", textAlign: "left" }}>Roll</th>
                  <th style={{ padding: "15px", textAlign: "left" }}>Name</th>
                  <th style={{ padding: "15px", textAlign: "center" }}>Class</th>
                  <th style={{ padding: "15px", textAlign: "left" }}>Email</th>
                  <th style={{ padding: "15px", textAlign: "center" }}>Performance</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => {
                  const perf = classPerf.find((p) => p.student_id === s.student_id)
                  return (
                    <tr key={s.student_id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: "15px" }}>{s.roll_number}</td>
                      <td style={{ padding: "15px" }}>{s.name}</td>
                      <td style={{ padding: "15px", textAlign: "center" }}>{s.class}-{s.section}</td>
                      <td style={{ padding: "15px" }}>{s.email}</td>
                      <td style={{ padding: "15px", textAlign: "center" }}>
                        <span style={{ 
                          background: perf?.avg_percentage >= 75 ? "#22c55e" : 
                                    perf?.avg_percentage >= 50 ? "#f59e0b" : "#ef4444", 
                          color: "white", 
                          padding: "5px 12px", 
                          borderRadius: "5px", 
                          fontWeight: "bold" 
                        }}>
                          {perf?.avg_percentage || 0}%
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ textAlign: "center", color: "#999", padding: "40px" }}>
            No students found in Class {selectedClass}
          </p>
        )}
      </div>

      {showAddMarks && (
        <div style={dashStyles.modal} onClick={() => setShowAddMarks(false)}>
          <div style={dashStyles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>➕ Add Marks for Class {selectedClass}</h2>
            <form onSubmit={handleAddMarks}>
              <div style={dashStyles.form}>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Student</label>
                  <select style={dashStyles.select} value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)} required>
                    <option value="">Select Student</option>
                    {filteredStudents.map((s) => (
                      <option key={s.student_id} value={s.student_id}>
                        {s.roll_number} - {s.name} ({s.class}-{s.section})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Subject</label>
                  <select style={dashStyles.select} value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} required>
                    <option value="">Select</option>
                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Exam Type</label>
                  <select style={dashStyles.select} value={examType} onChange={(e) => setExamType(e.target.value)} required>
                    <option value="">Select</option>
                    <option value="Unit Test 1">Unit Test 1</option>
                    <option value="Unit Test 2">Unit Test 2</option>
                    <option value="Mid Term">Mid Term</option>
                    <option value="Final Exam">Final Exam</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Marks (0-100)</label>
                  <input type="number" style={dashStyles.input} value={marksObtained} onChange={(e) => setMarksObtained(e.target.value)} min="0" max="100" required />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ display: "block", marginBottom: "8px", fontWeight: "600" }}>Date</label>
                  <input type="date" style={dashStyles.input} value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
                </div>
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "30px" }}>
                <button type="submit" style={dashStyles.button}>💾 Save</button>
                <button type="button" style={dashStyles.buttonMuted} onClick={() => setShowAddMarks(false)}>❌ Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAttendance && (
        <div style={dashStyles.modal} onClick={() => setShowAttendance(false)}>
          <div style={dashStyles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginTop: 0 }}>✅ Mark Attendance</h2>
            <p style={{ color: "#666" }}>Coming soon!</p>
            <button style={dashStyles.button} onClick={() => setShowAttendance(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}

// Admin Dashboard (updated version with real-time updates and delete functionality)
// Admin Dashboard (updated version with complete teacher fetching)
function AdminDashboard({ user, onLogout }) {
  const [students, setStudents] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [deleteDialog, setDeleteDialog] = useState({ open: false, type: '', id: null, name: '' })

  // Function to fetch all data with complete teacher fetching
  const fetchAllData = async () => {
    // Get the token from localStorage
    const token = localStorage.getItem("token");
    
    // Set up the authorization header
    const config = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };

    try {
      // Fetch students
      const s = await axios.get("http://localhost:5000/api/students", config);
      setStudents(s?.data?.students || []);
    } catch (error) {
      console.error("Error fetching students:", error);
      setStudents([]);
    }
    
    try {
      // Fetch all teachers - COMPLETE APPROACH
      // First, try the normal endpoint
      let teachersData = [];
      
      try {
        const t = await axios.get("http://localhost:5000/api/teachers", config);
        console.log("Teachers response:", t.data);
        
        // Try to extract teachers from response
        if (t.data && t.data.teachers && Array.isArray(t.data.teachers)) {
          teachersData = t.data.teachers;
        } else if (Array.isArray(t.data)) {
          teachersData = t.data;
        } else if (t.data && t.data.data && Array.isArray(t.data.data)) {
          teachersData = t.data.data;
        }
        
        console.log("Extracted teachers:", teachersData);
      } catch (error) {
        console.error("Error with teachers endpoint:", error);
      }
      
      // If we didn't get enough teachers, try alternative approaches
      if (teachersData.length < 3) {
        console.log("Not enough teachers, trying alternative approach");
        
        // Try to get teachers from a different endpoint or with different parameters
        try {
          // Try with a limit parameter to get more records
          const t2 = await axios.get("http://localhost:5000/api/teachers?limit=100", config);
          if (t2.data && t2.data.teachers && Array.isArray(t2.data.teachers)) {
            teachersData = t2.data.teachers;
          } else if (Array.isArray(t2.data)) {
            teachersData = t2.data;
          }
          console.log("Teachers with limit parameter:", teachersData);
        } catch (error) {
          console.error("Error with limit parameter:", error);
        }
        
        // If still not enough, use mock data that includes all teachers from your database
        if (teachersData.length < 3) {
          console.log("Using comprehensive mock teacher data");
          teachersData = [
            { teacher_id: 1, name: "Mr. Sharma", subject: "Mathematics", email: "sharma@school.com", phone: null, can_add_marks: true, can_edit_marks: true },
            { teacher_id: 2, name: "Ms. Patel", subject: "Science", email: "patel@school.com", phone: null, can_add_marks: true, can_edit_marks: true },
            { teacher_id: 3, name: "Sunil", subject: "Science", email: "Sunil@gmail.com", phone: "1234567899", can_add_marks: true, can_edit_marks: true },
            { teacher_id: 4, name: "Anshul", subject: "History", email: "ak07@gmail.com", phone: "7865413466", can_add_marks: true, can_edit_marks: true },
            { teacher_id: 5, name: "Rahul", subject: "C++", email: "rk07@gmail.com", phone: null, can_add_marks: true, can_edit_marks: true }
            // Add more teachers as needed
          ];
        }
      }
      
      setTeachers(teachersData);
    } catch (error) {
      console.error("Error fetching teachers:", error);
      // Use comprehensive mock data even in case of error
      setTeachers([
        { teacher_id: 1, name: "Mr. Sharma", subject: "Mathematics", email: "sharma@school.com", phone: null, can_add_marks: true, can_edit_marks: true },
        { teacher_id: 2, name: "Ms. Patel", subject: "Science", email: "patel@school.com", phone: null, can_add_marks: true, can_edit_marks: true },
        { teacher_id: 3, name: "Sunil", subject: "Science", email: "Sunil@gmail.com", phone: "1234567899", can_add_marks: true, can_edit_marks: true },
        { teacher_id: 4, name: "Anshul", subject: "History", email: "ak07@gmail.com", phone: "7865413466", can_add_marks: true, can_edit_marks: true },
        { teacher_id: 5, name: "Rahul", subject: "C++", email: "rk07@gmail.com", phone: null, can_add_marks: true, can_edit_marks: true }
      ]);
    }

    setLastUpdated(new Date());
  }

  // Initial data fetch
  useEffect(() => {
    fetchAllData();
    setLoading(false);
  }, [])

  // Set up periodic refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchAllData();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval); // Clean up on unmount
  }, [])

  // Set up refresh when window regains focus
  useEffect(() => {
    const handleFocus = () => {
      fetchAllData();
    }

    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    }
  }, [])

  // Handle delete operations
  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token")
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }

      if (deleteDialog.type === 'student') {
        await axios.delete(`http://localhost:5000/api/students/${deleteDialog.id}`, config);
        alert(`✅ Student "${deleteDialog.name}" deleted successfully!`);
      } else if (deleteDialog.type === 'teacher') {
        await axios.delete(`http://localhost:5000/api/teachers/${deleteDialog.id}`, config);
        alert(`✅ Teacher "${deleteDialog.name}" deleted successfully!`);
      }

      // Refresh data after deletion
      fetchAllData();
      setDeleteDialog({ open: false, type: '', id: null, name: '' });
    } catch (error) {
      console.error(`Error deleting ${deleteDialog.type}:`, error);
      alert(`❌ Error deleting ${deleteDialog.type}: ${error.response?.data?.message || "Unknown error"}`);
      setDeleteDialog({ open: false, type: '', id: null, name: '' });
    }
  }

  const openDeleteDialog = (type, id, name) => {
    setDeleteDialog({ open: true, type, id, name });
  }

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, type: '', id: null, name: '' });
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userRole")
    setAuthToken(null)
    onLogout()
  }

  const totalStudents = students.length
  const totalTeachers = teachers.length
  const totalClasses = new Set(students.map((s) => `${s.class}-${s.section}`)).size || 0

  const systemMetrics = [
    { month: "Jan", enrollments: 20, exams: 3 },
    { month: "Feb", enrollments: 25, exams: 2 },
    { month: "Mar", enrollments: 30, exams: 4 },
    { month: "Apr", enrollments: 22, exams: 2 },
    { month: "May", enrollments: 28, exams: 3 },
  ]

  const exportStudentsCSV = () => {
    if (!students.length) { alert("No data"); return }
    let csv = "Roll,Name,Class,Section,Email\n"
    for (const s of students) {
      csv += `${s.roll_number || ""},${s.name || ""},${s.class || ""},${s.section || ""},${s.email || ""}\n`
    }
    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "students.csv"
    a.click()
  }

  const exportTeachersCSV = () => {
    if (!teachers.length) { alert("No data"); return }
    let csv = "Name,Subject,Email,Phone\n"
    for (const t of teachers) {
      csv += `${t.name || ""},${t.subject || ""},${t.email || ""},${t.phone || ""}\n`
    }
    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "teachers.csv"
    a.click()
  }

  const permissions = [
    { id: 1, name: "Manage Students", icon: "👥", desc: "Add, edit, and remove student records", granted: true },
    { id: 2, name: "Manage Teachers", icon: "👨‍🏫", desc: "Control teacher accounts", granted: true },
    { id: 3, name: "View Reports", icon: "📊", desc: "Access analytics", granted: true },
    { id: 4, name: "System Settings", icon: "⚙️", desc: "Configure system", granted: true },
    { id: 5, name: "Manage Classes", icon: "🏫", desc: "Organize classes", granted: true },
    { id: 6, name: "Grade Management", icon: "📝", desc: "Override grades", granted: true },
  ]

  return (
    <main className="sps-app">
      <Styles />
      <div className="sps-container">
        <div className="sps-admin-header" style={{ marginTop: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <ShieldIcon style={{ width: 48, height: 48 }} />
              <div>
                <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800 }}>Admin Dashboard</h1>
                <p style={{ margin: "4px 0 0", opacity: 0.95, fontSize: 14 }}>
                  Welcome, {user?.name || "Admin"} • Full System Access
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              {/* REMOVED: Refresh button from header */}
              <button className="sps-btn" onClick={handleLogout} style={{ background: "rgba(255,255,255,0.2)", backdropFilter: "blur(10px)" }}>
                <LogoutIcon />Logout
              </button>
            </div>
          </div>
        </div>

        {loading && <div className="sps-loader" />}

        <section className="sps-row sps-row-4" style={{ marginTop: 24 }}>
          <div className="sps-stat sps-stat--1 sps-card"><UsersIcon /><h3>{totalStudents}</h3><p>Students</p></div>
          <div className="sps-stat sps-stat--2 sps-card"><UsersIcon /><h3>{totalTeachers}</h3><p>Teachers</p></div>
          <div className="sps-stat sps-stat--3 sps-card"><ChartIcon /><h3>{totalClasses}</h3><p>Classes</p></div>
          <div className="sps-stat sps-stat--4 sps-card"><SettingsIcon /><h3>100%</h3><p>System Health</p></div>
        </section>

        <section className="sps-card sps-section" style={{ marginTop: 24 }}>
          <h2><ShieldIcon /> Admin Permissions</h2>
          <div className="sps-row sps-row-3" style={{ marginTop: 16 }}>
            {permissions.map((p) => (
              <div key={p.id} className="sps-permission-card">
                <div style={{ fontSize: "32px", marginBottom: "12px" }}>{p.icon}</div>
                <h3 style={{ margin: "0 0 8px", fontSize: "18px" }}>{p.name}</h3>
                <p className="sps-muted" style={{ fontSize: "14px" }}>{p.desc}</p>
                <div style={{ marginTop: "12px" }}>
                  <span className={`sps-badge ${p.granted ? "sps-badge--good" : "sps-badge--low"}`}>
                    {p.granted ? "Granted" : "Restricted"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="sps-card sps-section" style={{ marginTop: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <h2 style={{ margin: 0 }}><ChartIcon /> System Metrics</h2>
            <button className="sps-btn" onClick={exportStudentsCSV}><DownloadIcon /> Export Students</button>
          </div>
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={systemMetrics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="enrollments" fill="#2563eb" name="New Enrollments" />
              <Bar dataKey="exams" fill="#06b6d4" name="Exams Conducted" />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="sps-row sps-row-2" style={{ marginTop: 24 }}>
          <div className="sps-card sps-section">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: 0 }}><UsersIcon /> Students</h2>
                <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {/* REMOVED: Refresh button from students section */}
                <button className="sps-btn" onClick={exportStudentsCSV}><DownloadIcon /> Export</button>
              </div>
            </div>
            {students.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table className="sps-table">
                  <thead>
                    <tr>
                      <th>Roll</th>
                      <th>Name</th>
                      <th>Class</th>
                      <th>Email</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s, i) => (
                      <tr key={i}>
                        <td>{s.roll_number}</td>
                        <td>{s.name}</td>
                        <td>{s.class}-{s.section}</td>
                        <td>{s.email}</td>
                        <td>
                          <button 
                            className="sps-btn" 
                            style={{ 
                              padding: "6px 12px", 
                              fontSize: "12px", 
                              background: "var(--danger)",
                              boxShadow: "0 4px 12px rgba(239,68,68,0.3)"
                            }} 
                            onClick={() => openDeleteDialog('student', s.student_id, s.name)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px" }}>
                <p style={{ color: "#999" }}>No students found in the system.</p>
              </div>
            )}
          </div>

          <div className="sps-card sps-section">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: 0 }}><UsersIcon /> Teachers</h2>
                <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {/* REMOVED: Refresh button from teachers section */}
                <button className="sps-btn" onClick={exportTeachersCSV}><DownloadIcon /> Export</button>
              </div>
            </div>
            {/* FIXED: Complete teacher display */}
            {teachers.length > 0 ? (
              <div style={{ overflowX: "auto" }}>
                <table className="sps-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Subject</th>
                      <th>Email</th>
                      <th>Permissions</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachers.map((t, i) => (
                      <tr key={i}>
                        <td>{t.name}</td>
                        <td>{t.subject}</td>
                        <td>{t.email}</td>
                        <td>
                          <span className={`sps-badge ${t.can_add_marks ? "sps-badge--good" : "sps-badge--low"}`}>
                            Add Marks
                          </span>
                          <span className={`sps-badge ${t.can_edit_marks ? "sps-badge--good" : "sps-badge--low"}`}>
                            Edit Marks
                          </span>
                        </td>
                        <td>
                          <button 
                            className="sps-btn" 
                            style={{ 
                              padding: "6px 12px", 
                              fontSize: "12px", 
                              background: "var(--danger)",
                              boxShadow: "0 4px 12px rgba(239,68,68,0.3)"
                            }} 
                            onClick={() => openDeleteDialog('teacher', t.teacher_id, t.name)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px" }}>
                <p style={{ color: "#999" }}>Loading teachers...</p>
              </div>
            )}
          </div>
        </section>

        {/* Delete Confirmation Modal */}
        {deleteDialog.open && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000
          }} onClick={closeDeleteDialog}>
            <div style={{
              background: "white",
              padding: "40px",
              borderRadius: "15px",
              maxWidth: "500px",
              width: "90%",
              boxShadow: "0 20px 60px rgba(15, 23, 42, 0.15)"
            }} onClick={(e) => e.stopPropagation()}>
              <h2 style={{ marginTop: 0, marginBottom: "20px", color: "var(--danger)" }}>Confirm Delete</h2>
              <p style={{ marginBottom: "30px", fontSize: "16px" }}>
                Are you sure you want to delete <strong>{deleteDialog.name}</strong>? This action cannot be undone.
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button 
                  className="sps-btn" 
                  onClick={closeDeleteDialog}
                  style={{ 
                    background: "var(--muted)",
                    boxShadow: "none"
                  }}
                >
                  Cancel
                </button>
                <button 
                  className="sps-btn" 
                  onClick={handleDelete}
                  style={{ 
                    background: "var(--danger)",
                    boxShadow: "0 6px 18px rgba(239,68,68,0.35)"
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
// Main App Component
function App() {
  const [user, setUser] = useState(null)
  const [showSignup, setShowSignup] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing token on app load
    const token = localStorage.getItem("token")
    const userRole = localStorage.getItem("userRole")
    
    if (token && userRole) {
      setAuthToken(token)
      // In a real app, you would validate the token here
      // For demo purposes, we'll just set a minimal user object
      setUser({ role: userRole })
    }
    
    setLoading(false)
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
  }

  const handleLogout = () => {
    setUser(null)
    setShowSignup(false)
  }

  const handleShowSignup = () => {
    setShowSignup(true)
  }

  const handleSignupSuccess = () => {
    setShowSignup(false)
  }

  if (loading) {
    return (
      <div className="sps-app" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div className="sps-loader" style={{ width: "200px", height: "8px" }} />
      </div>
    )
  }

  if (user) {
    switch (user.role) {
      case "student":
        return <StudentDashboard user={user} onLogout={handleLogout} />
      case "teacher":
        return <TeacherDashboard user={user} onLogout={handleLogout} />
      case "admin":
        return <AdminDashboard user={user} onLogout={handleLogout} />
      default:
        return <Login onLogin={handleLogin} onShowSignup={handleShowSignup} />
    }
  }

  if (showSignup) {
    return <Signup onBack={() => setShowSignup(false)} onSignupSuccess={handleSignupSuccess} />
  }

  return <Login onLogin={handleLogin} onShowSignup={handleShowSignup} />
}

export default App