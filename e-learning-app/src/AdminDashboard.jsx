import React, { useState, useEffect } from "react";

/**
 * Util sederhana untuk parse CSV
 * KETERBATASAN:
 * - Hanya mendukung CSV simpel (tanpa koma di dalam sel, tanpa quote kompleks)
 * - Baris kosong di-skip
 */

function simpleParseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return { header: [], rows: [] };

  const header = lines[0].split(",").map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(",").map((c) => c.trim());
    const obj = {};
    header.forEach((h, idx) => {
      obj[h] = cols[idx] ?? "";
    });
    return obj;
  });

  return { header, rows };
}

/**
 * KOMPONEN: Box Import User (CSV)
 * - Validasi ext .csv
 * - Baca & preview 5 baris pertama
 * - Validasi kolom
 * - Upload ke /api/users/import-csv
 */
function UserImportBox({ onAfterImport }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info"); // 'info' | 'error'
  const [previewHeader, setPreviewHeader] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);
  const [columnWarning, setColumnWarning] = useState("");
  const [roleWarning, setRoleWarning] = useState("");

  const REQUIRED_COLS = ["username", "password", "nama_lengkap", "role", "kelas"];

  const resetPreview = () => {
    setPreviewHeader([]);
    setPreviewRows([]);
    setColumnWarning("");
    setRoleWarning("");
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    setMessage("");
    setMessageType("info");
    resetPreview();

    if (!f) {
      setFile(null);
      return;
    }

    if (!f.name.toLowerCase().endsWith(".csv")) {
      setFile(null);
      setMessageType("error");
      setMessage("File tidak valid. Harus format .CSV");
      e.target.value = "";
      return;
    }

    setFile(f);

    // Baca file untuk preview
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const { header, rows } = simpleParseCsv(text);

      if (!header || header.length === 0) {
        setMessageType("error");
        setMessage("File CSV kosong atau header tidak terbaca.");
        return;
      }

      // Simpan header & max 5 baris untuk preview
      setPreviewHeader(header);
      setPreviewRows(rows.slice(0, 5));

      // Validasi kolom
      const headerLower = header.map((h) => h.toLowerCase());
      const missing = REQUIRED_COLS.filter(
        (col) => !headerLower.includes(col.toLowerCase())
      );
      if (missing.length > 0) {
        setColumnWarning(
          `Kolom wajib yang belum ada: ${missing.join(
            ", "
          )}. Silakan perbaiki file sebelum upload ke server.`
        );
      } else {
        setColumnWarning("");
      }

      // Validasi role pada baris preview
      const allowedRoles = ["guru", "siswa", "admin"];
      const invalidRoleRows = rows
        .slice(0, 10)
        .filter(
          (r) =>
            r.role &&
            !allowedRoles.includes((r.role || "").toString().toLowerCase())
        );

      if (invalidRoleRows.length > 0) {
        setRoleWarning(
          "Ada nilai 'role' yang tidak valid di preview (contoh yang diizinkan: guru, siswa, admin)."
        );
      } else {
        setRoleWarning("");
      }
    };

    reader.onerror = () => {
      setMessageType("error");
      setMessage("Gagal membaca file di browser.");
    };

    reader.readAsText(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("info");

    if (!file) {
      setMessageType("error");
      setMessage("Silakan pilih file CSV terlebih dahulu.");
      return;
    }

    if (columnWarning) {
      // Boleh tetap upload, tapi kasih peringatan
      const lanjut = window.confirm(
        "Kolom CSV belum sesuai saran (lihat peringatan). Tetap lanjut upload ke server?"
      );
      if (!lanjut) return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      // NAMA FIELD HARUS "file" → sesuai server.js (upload.single("file"))
      formData.append("file", file);

      const res = await fetch("http://localhost:3000/api/users/import-csv", {
        method: "POST",
        headers: {
          "x-user-role": "admin", // 🔑 penting agar tidak 403
        },
        body: formData,
      });

      const data = await res.json();

      if (!data.success) {
        setMessageType("error");
        setMessage(data.message || "Import CSV gagal di proses server.");
      } else {
        setMessageType("info");
        setMessage(
          `Import selesai ✅. Total baris yang diproses: ${
            data.total_rows ?? "-"
          }`
        );
        setFile(null);
        resetPreview();
        // panggil callback supaya tabel user di AdminDashboard refresh
        if (typeof onAfterImport === "function") {
          onAfterImport();
        }
      }
    } catch (err) {
      console.error("Import error:", err);
      setMessageType("error");
      setMessage("Terjadi kesalahan koneksi ke server.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        padding: 16,
        borderRadius: 10,
        border: "1px solid #e5e7eb",
        backgroundColor: "#f9fafb",
      }}
    >
      <h3 style={{ marginTop: 0, marginBottom: 8 }}>Import Guru & Siswa (CSV)</h3>
      <p
        style={{
          marginTop: 0,
          marginBottom: 12,
          fontSize: 13,
          color: "#4b5563",
        }}
      >
        Format kolom (header) yang disarankan:
        <br />
        <code>username, password, nama_lengkap, role, kelas</code>
        <br />
        Role yang valid: <b>guru</b>, <b>siswa</b>, <b>admin</b>.
        <br />
        Simpan dari Excel sebagai{" "}
        <strong>CSV (Comma separated values / .csv)</strong>.
      </p>

      <form onSubmit={handleSubmit}>
        <input
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          style={{ marginBottom: 12 }}
        />
        <br />
        <button
          type="submit"
          disabled={uploading || !file}
          style={{
            backgroundColor: "#3b82f6",
            color: "#fff",
            border: "none",
            padding: "8px 14px",
            borderRadius: 6,
            cursor: uploading || !file ? "not-allowed" : "pointer",
            fontWeight: 600,
            fontSize: 14,
            opacity: uploading || !file ? 0.7 : 1,
          }}
        >
          {uploading ? "Mengupload..." : "Upload & Import CSV"}
        </button>
      </form>

      {/* Peringatan kolom / role */}
      {columnWarning && (
        <p
          style={{
            marginTop: 10,
            fontSize: 12,
            color: "#b45309",
            backgroundColor: "#fffbeb",
            padding: 8,
            borderRadius: 6,
          }}
        >
          ⚠️ {columnWarning}
        </p>
      )}
      {roleWarning && (
        <p
          style={{
            marginTop: 6,
            fontSize: 12,
            color: "#b45309",
            backgroundColor: "#fef3c7",
            padding: 8,
            borderRadius: 6,
          }}
        >
          ⚠️ {roleWarning}
        </p>
      )}

      {/* Pesan sukses / error */}
      {message && (
        <p
          style={{
            marginTop: 10,
            fontSize: 13,
            color: messageType === "error" ? "#b91c1c" : "#15803d",
          }}
        >
          {message}
        </p>
      )}

      {/* PREVIEW CSV */}
      {previewHeader.length > 0 && previewRows.length > 0 && (
        <div
          style={{
            marginTop: 14,
            fontSize: 12,
          }}
        >
          <p style={{ margin: "0 0 6px 0", color: "#4b5563" }}>
            Preview 5 baris pertama:
          </p>
          <div
            style={{
              maxHeight: 200,
              overflow: "auto",
              border: "1px solid #e5e7eb",
              borderRadius: 6,
            }}
          >
            <table
              style={{
                borderCollapse: "collapse",
                width: "100%",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#e5e7eb" }}>
                  {previewHeader.map((h) => (
                    <th
                      key={h}
                      style={{
                        border: "1px solid #d1d5db",
                        padding: "4px 6px",
                        textAlign: "left",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, idx) => (
                  <tr key={idx}>
                    {previewHeader.map((h) => (
                      <td
                        key={h}
                        style={{
                          border: "1px solid #e5e7eb",
                          padding: "4px 6px",
                        }}
                      >
                        {row[h] ?? ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * KOMPONEN UTAMA: AdminDashboard
 */
function AdminDashboard({ user, onLogout }) {

  const [form, setForm] = useState({
    username: "",
    password: "",
    nama_lengkap: "",
    role: "siswa",
    kelas: "",
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterRole, setFilterRole] = useState("all");

  // Ambil semua user dari backend (ADMIN ONLY)
const fetchUsers = async () => {
  try {
    const res = await fetch("http://localhost:3000/api/users", {
      headers: {
        "x-user-role": user.role, // ⬅️ KUNCI agar tidak 403
      },
    });

    const data = await res.json();
    if (data.success) {
      setUsers(data.users);
    } else {
      console.error("Response error:", data.message);
    }
  } catch (err) {
    console.error("Gagal ambil data users", err);
  }
};

useEffect(() => {
  if (user?.role === "admin") {
    fetchUsers();
  }
}, [user]);


  // Handle input form tambah 1 user
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
  
    const payload = {
      username: form.username,
      password: form.password,
      nama_lengkap: form.nama_lengkap,
      role: form.role,
      kelas: form.role === "siswa" ? form.kelas : null,
    };
  
    try {
      const res = await fetch("http://localhost:3000/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": user.role,
        },
        body: JSON.stringify(payload),
      });
  
      const data = await res.json();
  
      if (!res.ok || !data.success) {
        alert(data.message || "Gagal menambah user");
      } else {
        alert("User berhasil ditambahkan");
  
        // reset form
        setForm({
          username: "",
          password: "",
          nama_lengkap: "",
          role: "siswa",
          kelas: "",
        });
  
        // 🔥 REFRESH TABLE
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
      alert("Gagal koneksi ke server");
    } finally {
      setLoading(false);
    }
  };
  

  // Hapus user
  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus user ini?")) return;

    try {
      const res = await fetch(`http://localhost:3000/api/users/${id}`, {
        method: "DELETE",
        headers: {
          "x-user-role": user.role,
        },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || "Gagal menghapus user");
      } else {
        fetchUsers();
      }
    } catch (error) {
      console.error(error);
      alert("Gagal koneksi ke server");
    }
  };

  // Filter user berdasarkan role
  const filteredUsers =
    filterRole === "all"
      ? users
      : users.filter((u) => u.role === filterRole);

  return (
    <div
      style={{
        padding: 30,
        fontFamily: "Arial, sans-serif",
        backgroundColor: "#f3f4f6",
        minHeight: "100vh",
      }}
    >
      {/* HEADER */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: "#2e8b57" }}>
            Dashboard Admin - Kelola User
          </h2>
          <p style={{ margin: 0, color: "#555", fontSize: 14 }}>
            Tambah guru & siswa, dan import data dari Excel (CSV).
          </p>
        </div>
        <button
          onClick={onLogout}
          style={{
            backgroundColor: "#ef4444",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: 6,
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Logout
        </button>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gap: 20,
        }}
      >
        {/* FORM TAMBAH USER */}
        <section
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 10,
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          }}
        >
          <h3 style={{ marginTop: 0 }}>Tambah Guru / Siswa</h3>
          <form
            onSubmit={handleSubmit}
            style={{ display: "grid", gap: 10, maxWidth: 400 }}
          >
            <input
              name="username"
              placeholder="Username / NIP / NIS"
              value={form.username}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password awal"
              value={form.password}
              onChange={handleChange}
              required
            />
            <input
              name="nama_lengkap"
              placeholder="Nama Lengkap"
              value={form.nama_lengkap}
              onChange={handleChange}
              required
            />
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="guru">Guru</option>
              <option value="siswa">Siswa</option>
              <option value="admin">Admin</option>
            </select>

            {form.role === "siswa" && (
              <input
                name="kelas"
                placeholder="Kelas (misal: 7A)"
                value={form.kelas}
                onChange={handleChange}
              />
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                backgroundColor: "#22c55e",
                color: "white",
                border: "none",
                padding: "10px 16px",
                borderRadius: 6,
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              {loading ? "Menyimpan..." : "Simpan User"}
            </button>
          </form>
        </section>

        {/* UPLOAD CSV (pakai komponen baru) */}
        <section
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 10,
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          }}
        >
          <UserImportBox onAfterImport={fetchUsers} />
        </section>
      </div>

      {/* TABEL USER */}
      <section
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 10,
          boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          marginTop: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <h3 style={{ margin: 0 }}>Daftar User</h3>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          >
            <option value="all">Semua</option>
            <option value="admin">Admin</option>
            <option value="guru">Guru</option>
            <option value="siswa">Siswa</option>
          </select>
        </div>

        <table
          border="1"
          cellPadding="8"
          style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}
        >
          <thead>
            <tr style={{ background: "#f0f0f0" }}>
              <th>ID</th>
              <th>Username</th>
              <th>Nama</th>
              <th>Role</th>
              <th>Kelas</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.nama_lengkap}</td>
                <td>{u.role}</td>
                <td>{u.kelas || "-"}</td>
                <td>
                  <button
                    onClick={() => handleDelete(u.id)}
                    style={{
                      backgroundColor: "#ef4444",
                      color: "white",
                      border: "none",
                      padding: "4px 10px",
                      borderRadius: 4,
                      cursor: "pointer",
                      fontSize: 12,
                    }}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: 16 }}>
                  Belum ada data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export default AdminDashboard;
