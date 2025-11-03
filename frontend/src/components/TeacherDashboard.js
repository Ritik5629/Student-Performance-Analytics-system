// Updated Teacher Dashboard - REPLACE THE OLD ONE IN APP.JS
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