import React, { useEffect, useState } from "react";

function GuruDashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  const [form, setForm] = useState({
    title: "",
    subject_id: "",
    description: "",
    deadline: "",
    kelas: "",
  });

  // =========================
  // FETCH MAPEL
  // =========================
  const fetchSubjects = async () => {
    const res = await fetch("http://localhost:3000/api/subjects");
    const data = await res.json();
    if (data.success) setSubjects(data.subjects);
  };

  // =========================
  // FETCH TASKS
  // =========================
  const fetchTasks = async () => {
    const res = await fetch(`http://localhost:3000/api/tasks?created_by=${user.id}`)
    const data = await res.json();
    if (data.success) setTasks(data.tasks);
  };

  useEffect(() => {
    fetchSubjects();
    fetchTasks();
  }, []);

  // =========================
  // BUAT TUGAS
  // =========================
  const handleCreateTask = async (e) => {
    e.preventDefault();
  
    if (!form.title || !form.subject_id) {
      alert("Judul dan mata pelajaran wajib diisi");
      return;
    }
  
    //🔍 TEST CEPAT — TARUH DI SINI
  console.log("DATA KIRIM KE SERVER:", {
    title: form.title,
    subject_id: form.subject_id,
    description: form.description,
    deadline: form.deadline,
    kelas: form.kelas,
    created_by: user.id,
  });


    try {
      const res = await fetch("http://localhost:3000/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          subject_id: Number(form.subject_id),
          description: form.description,
          deadline: form.deadline,
          kelas: form.kelas,
          created_by: user.id,
        }),
      });
  
      const data = await res.json();
  
      if (!data.success) {
        alert(data.message || "Gagal membuat tugas");
      } else {
        alert("Tugas berhasil dibuat");
        setForm({
          title: "",
          subject_id: "",
          description: "",
          deadline: "",
          kelas: "",
        });
        fetchTasks();
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menyimpan tugas");
    }
  };

  

  // =========================
  // BUKA PENGUMPULAN
  // =========================
  const openTask = async (task) => {
    setSelectedTask(task);
    const res = await fetch(
      `http://localhost:3000/api/tasks/${task.id}/submissions`
    );
    const data = await res.json();
    if (data.success) setSubmissions(data.submissions);
  };

  // =========================
  // NILAI TUGAS
  // =========================
  const submitGrade = async (id, score, note) => {
    await fetch(`http://localhost:3000/api/submissions/${id}/grade`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score, teacher_note: note }),
    });
    openTask(selectedTask);
  };

  return (
    <div style={{ padding: 30 }}>
      <h2>Dashboard Guru</h2>
      <button onClick={onLogout}>Logout</button>

      {/* ================= BUAT TUGAS ================= */}
      <h3>Buat Tugas Baru</h3>
      <form onSubmit={handleCreateTask} style={{ marginBottom: 20 }}>
        <input
          placeholder="Judul Tugas"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <br />

        <select
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          required
        >
          <option value="">-- Pilih Mata Pelajaran --</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <br />

        <input
          placeholder="Kelas (contoh: 7A)"
          value={form.kelas}
          onChange={(e) => setForm({ ...form, kelas: e.target.value })}
        />
        <br />

        <input
          type="date"
          value={form.deadline}
          onChange={(e) => setForm({ ...form, deadline: e.target.value })}
        />
        <br />

        <textarea
          placeholder="Deskripsi tugas"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />
        <br />

        <button type="submit">Simpan Tugas</button>
      </form>

      {/* ================= DAFTAR TUGAS ================= */}
      <h3>Daftar Tugas</h3>
      {tasks.map((t) => (
        <div key={t.id}>
          <strong>{t.title}</strong>
          <div>{t.subject_name}</div>
          <small>Kelas: {t.kelas || "Semua"}</small>
        </div>
      ))}

      {/* ================= PENGUMPULAN ================= */}
      {selectedTask && (
        <>
          <h3>Pengumpulan: {selectedTask.title}</h3>
          {submissions.length === 0 && <p>Belum ada pengumpulan.</p>}

          {submissions.map((s) => (
            <div
              key={s.id}
              style={{
                border: "1px solid #ccc",
                padding: 10,
                marginBottom: 8,
              }}
            >
              <strong>{s.nama_lengkap}</strong> ({s.username})
              <p>{s.answer_text}</p>

              {s.file_path && (
                <a
                  href={`http://localhost:3000/uploads/${s.file_path}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Lihat Lampiran
                </a>
              )}

              <div style={{ marginTop: 6 }}>
                <input
                  type="number"
                  placeholder="Nilai"
                  defaultValue={s.score || ""}
                  onBlur={(e) =>
                    submitGrade(
                      s.id,
                      e.target.value,
                      s.teacher_note || ""
                    )
                  }
                />
                <br />
                <textarea
                  placeholder="Catatan guru"
                  defaultValue={s.teacher_note || ""}
                  onBlur={(e) =>
                    submitGrade(s.id, s.score || 0, e.target.value)
                  }
                />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default GuruDashboard;
