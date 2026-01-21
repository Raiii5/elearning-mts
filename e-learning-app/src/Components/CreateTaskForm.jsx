import React, { useEffect, useState } from "react";

function CreateTaskForm({ onCancel, onSave }) {
  const [subjects, setSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);

  const [form, setForm] = useState({
    title: "",
    subject_id: "",
    description: "",
    deadline: "",
  });

  // ==========================
  // Ambil daftar mapel dari backend
  // ==========================
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/subjects");
        const data = await res.json();
        if (data.success) {
          setSubjects(data.subjects || []);
        }
      } catch (err) {
        console.error("Gagal mengambil subjects:", err);
      } finally {
        setLoadingSubjects(false);
      }
    };

    fetchSubjects();
  }, []);

  // ==========================
  // Handle perubahan input
  // ==========================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // ==========================
  // Submit form
  // ==========================
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.title || !form.subject_id) {
      alert("Judul dan Mata Pelajaran wajib diisi");
      return;
    }

    onSave({
      title: form.title,
      subject_id: Number(form.subject_id), // ⬅️ PENTING
      description: form.description,
      deadline: form.deadline,
    });
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          padding: 24,
          borderRadius: 10,
          width: "100%",
          maxWidth: 480,
          boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Buat Tugas Baru</h2>

        <form onSubmit={handleSubmit}>
          {/* Judul */}
          <label style={{ fontWeight: 600 }}>Judul Tugas</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Contoh: Analisis Puisi"
            style={inputStyle}
            required
          />

          {/* Mata Pelajaran */}
          <label style={{ fontWeight: 600, marginTop: 12 }}>
            Mata Pelajaran
          </label>

          {loadingSubjects ? (
            <p>Memuat mata pelajaran...</p>
          ) : (
            <select
              name="subject_id"
              value={form.subject_id}
              onChange={handleChange}
              style={inputStyle}
              required
            >
              <option value="">-- Pilih Mata Pelajaran --</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}

          {/* Instruksi */}
          <label style={{ fontWeight: 600, marginTop: 12 }}>Instruksi</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Tuliskan instruksi tugas di sini..."
            style={{ ...inputStyle, resize: "vertical" }}
          />

          {/* Deadline */}
          <label style={{ fontWeight: 600, marginTop: 12 }}>Tenggat</label>
          <input
            type="date"
            name="deadline"
            value={form.deadline}
            onChange={handleChange}
            style={inputStyle}
          />

          {/* Action */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 20,
            }}
          >
            <button
              type="button"
              onClick={onCancel}
              style={btnSecondary}
            >
              Batal
            </button>
            <button
              type="submit"
              style={btnPrimary}
            >
              Simpan Tugas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==========================
   STYLE HELPER
========================== */
const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  marginTop: 6,
  marginBottom: 10,
  borderRadius: 6,
  border: "1px solid #d1d5db",
  fontSize: 14,
};

const btnPrimary = {
  backgroundColor: "#22c55e",
  color: "#fff",
  border: "none",
  padding: "10px 16px",
  borderRadius: 6,
  fontWeight: 600,
  cursor: "pointer",
};

const btnSecondary = {
  backgroundColor: "#e5e7eb",
  color: "#111827",
  border: "none",
  padding: "10px 16px",
  borderRadius: 6,
  fontWeight: 600,
  cursor: "pointer",
};

export default CreateTaskForm;
