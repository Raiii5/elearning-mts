// src/StudentDashboard.jsx
import React, { useEffect, useState } from "react";

function StudentDashboard({ user, onLogout }) {
  /* =========================
     GUARD: user tidak ada
  ========================== */
  if (!user) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 16,
          fontFamily: "Arial, sans-serif",
        }}
      >
        <p>Data akun tidak ditemukan. Silakan login ulang.</p>
        <button
          onClick={onLogout}
          style={{
            backgroundColor: "#ef4444",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: 6,
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Kembali ke Login
        </button>
      </div>
    );
  }

  /* =========================
     STATE
  ========================== */
  const [subjects, setSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);

  const [selectedSubject, setSelectedSubject] = useState(null);

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const [selectedTask, setSelectedTask] = useState(null);
  const [answer, setAnswer] = useState("");
  const [file, setFile] = useState(null);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const [showThanks, setShowThanks] = useState(false);
  const [lastSubmittedTask, setLastSubmittedTask] = useState(null);

  /* =========================
     FETCH SUBJECTS
  ========================== */
  const fetchSubjects = async () => {
    try {
      setLoadingSubjects(true);
      const res = await fetch("http://localhost:3000/api/subjects");
      const data = await res.json();

      if (data.success) {
        setSubjects(data.subjects || []);
      }
    } catch (err) {
      console.error("Fetch subjects error:", err);
    } finally {
      setLoadingSubjects(false);
    }
  };

  /* =========================
     FETCH TASKS BY SUBJECT
  ========================== */
  const fetchTasksForSubject = async (subject) => {
    if (!subject) return;
  
    try {
      setSelectedSubject(subject);
      setTasks([]);
      setLoadingTasks(true);
  
      const params = new URLSearchParams();
      params.append("user_id", user.id);          // 🔥 WAJIB
      params.append("subject_id", subject.id);    // 🔥 BENAR
      if (user.kelas) params.append("kelas", user.kelas);
  
      const res = await fetch(
        `http://localhost:3000/api/tasks?${params.toString()}`
      );
  
      const data = await res.json();
      if (data.success) {
        setTasks(data.tasks || []);
      }
    } catch (err) {
      console.error("Fetch tasks error:", err);
    } finally {
      setLoadingTasks(false);
    }
  };
  
  

  useEffect(() => {
    fetchSubjects();
  }, []);

  /* =========================
     SUBMIT TUGAS
  ========================== */
  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;

    if (!answer.trim() && !file) {
      alert("Isi jawaban atau lampirkan file.");
      return;
    }

    setLoadingSubmit(true);
    try {
      const formData = new FormData();
      formData.append("user_id", user.id);
      formData.append("answer_text", answer);
      if (file) formData.append("file", file);

      const res = await fetch(
        `http://localhost:3000/api/tasks/${selectedTask.id}/submit`,
        {
          method: "POST",
          body: formData,
        }
      );
      const data = await res.json();

      if (!data.success) {
        alert(data.message || "Gagal mengumpulkan tugas.");
      } else {
        setLastSubmittedTask(selectedTask);
        setShowThanks(true);
        setSelectedTask(null);
        setAnswer("");
        setFile(null);
      }
    } catch (err) {
      console.error(err);
      alert("Gagal koneksi ke server");
    } finally {
      setLoadingSubmit(false);
    }
  };

  /* =========================
     UI
  ========================== */
  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        minHeight: "100vh",
        backgroundColor: "#f3f4f6",
      }}
    >
      {/* HEADER */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 30px",
          backgroundColor: "#fff",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: "#2e8b57" }}>
            Guru Cerdas E-Learning
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: "#555" }}>
            Selamat datang, <b>{user.nama_lengkap}</b>{" "}
            {user.kelas && `(Kelas ${user.kelas})`}
          </p>
        </div>
        <button
          onClick={onLogout}
          style={{
            backgroundColor: "#ef4444",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: 6,
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Logout
        </button>
      </header>

      <main style={{ maxWidth: 900, margin: "30px auto", padding: "0 16px" }}>
        {/* MAPEL */}
        <section
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 10,
            marginBottom: 20,
          }}
        >
          <h3>Mata Pelajaran</h3>
          {loadingSubjects ? (
            <p>Memuat...</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
                gap: 12,
              }}
            >
              {subjects.map((s) => (
                <button
                  key={s.id}
                  onClick={() => fetchTasksForSubject(s)}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    border:
                      selectedSubject?.id === s.id
                        ? "2px solid #16a34a"
                        : "1px solid #e5e7eb",
                    backgroundColor: s.color || "#f9fafb",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <b>{s.name}</b>
                  <div style={{ fontSize: 12 }}>{s.code}</div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* TUGAS */}
        <section
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 10,
          }}
        >
          <h3>
            {selectedSubject
              ? `Tugas - ${selectedSubject.name}`
              : "Daftar Tugas"}
          </h3>

          {!selectedSubject && <p>Pilih mata pelajaran.</p>}
          {selectedSubject && loadingTasks && <p>Memuat tugas...</p>}
          {selectedSubject && !loadingTasks && tasks.length === 0 && (
            <p>Belum ada tugas.</p>
          )}

{tasks.map((t) => (
  <div
    key={t.id}
    style={{
      border: "1px solid #e5e7eb",
      padding: 16,
      borderRadius: 8,
      marginBottom: 12,
    }}
  >
    <h4>{t.title}</h4>
    <p>{t.description}</p>

    {t.deadline && <p>Deadline: {t.deadline}</p>}

    {/* STATUS SUBMIT */}
    {t.is_submitted ? (
      <span style={{ color: "green", fontWeight: 600 }}>
        ✅ Sudah dikumpulkan
      </span>
    ) : (
      <span style={{ color: "red", fontWeight: 600 }}>
        ❌ Belum dikumpulkan
      </span>
    )}

    <br />

    {/* BUTTON */}
    <button
      disabled={t.is_submitted}
      onClick={() => setSelectedTask(t)}
      style={{
        marginTop: 8,
        backgroundColor: t.is_submitted ? "#9ca3af" : "#3b82f6",
        color: "#fff",
        border: "none",
        padding: "6px 12px",
        borderRadius: 6,
        cursor: t.is_submitted ? "not-allowed" : "pointer",
      }}
    >
      {t.is_submitted ? "Sudah Dikumpulkan" : "Kerjakan"}
    </button>
  </div>
))}
        </section>
      </main>

      {/* MODAL SUBMIT */}
      {selectedTask && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <form
            onSubmit={handleSubmitTask}
            style={{
              background: "#fff",
              padding: 20,
              borderRadius: 10,
              width: "90%",
              maxWidth: 500,
            }}
          >
            <h3>{selectedTask.title}</h3>
            <textarea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Tulis jawaban..."
              style={{ width: "100%", marginBottom: 12 }}
            />
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button type="button" onClick={() => setSelectedTask(null)}>
                Batal
              </button>
              <button type="submit" disabled={loadingSubmit}>
                {loadingSubmit ? "Mengirim..." : "Kumpulkan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* THANK YOU */}
      {showThanks && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 2000,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: 30,
              borderRadius: 12,
              textAlign: "center",
            }}
          >
            <h2>Terima kasih 🎉</h2>
            <p>Tugas berhasil dikumpulkan.</p>
            <button onClick={() => setShowThanks(false)}>
              Kembali
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
