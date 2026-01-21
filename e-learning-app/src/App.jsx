import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSignOutAlt,
  faArrowLeft,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
// Import Icon Lucide untuk halaman Task List baru
import { LogOut, Users, FileEdit, Trash2, Plus } from "lucide-react";
import AdminDashboard from "./AdminDashboard";
import StudentDashboard from "./StudentDashboard";
import CreateTaskForm from "./Components/CreateTaskForm";


// ====================================================================
// DATA SIMULASI
// ====================================================================
const allClassDetails = {
  "Kelas 7": ["7 A", "7 B", "7 C"],
  "Kelas 8": ["8 A", "8 B", "8 C"],
  "Kelas 9": ["9 A", "9 B", "9 C", "9 D"],
};


// ====================================================================
// 1. KOMPONEN: GLOBAL LOADER
// ====================================================================
function GlobalLoader() {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(46, 139, 87, 0.95)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
        backdropFilter: "blur(4px)",
      }}
    >
      <FontAwesomeIcon icon={faSpinner} spin size="3x" color="white" />
      <h3
        style={{
          color: "white",
          marginTop: "20px",
          fontFamily: "Arial",
          fontWeight: "bold",
        }}
      >
        Memuat Data...
      </h3>
    </div>
  );
}

// ====================================================================
// 2. KOMPONEN: LOGIN FORM (KONEK KE BACKEND)
// ====================================================================
function LoginForm({ onLoginSuccess }) {
  const [idGuru, setIdGuru] = useState("");
  const [kataSandi, setKataSandi] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault(); // cegah reload
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: idGuru,     // sesuai backend
          password: kataSandi,  // sesuai backend
        }),
      });

      const data = await response.json();

      // ❌ LOGIN GAGAL
      if (!response.ok || !data.success) {
        alert(data.message || "Login gagal. Periksa ID dan Kata Sandi.");
        return;
      }

      // ✅ LOGIN BERHASIL → baru boleh masuk aplikasi
      // kalau mau pakai data.user (nama_lengkap, role, dll) tinggal diteruskan:
      onLoginSuccess(data.user);
    } catch (error) {
      console.error("Error saat login:", error);
      alert("Terjadi kesalahan koneksi ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="login-page"
      style={{
        fontFamily: "Arial, sans-serif",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundImage: "url(/Background-Sekolah.jpg)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        className="background-overlay"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(20, 109, 52, 0.69)",
          backdropFilter: "blur(0px)",
          zIndex: 1,
        }}
      ></div>

      <div
        className="login-container"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.9)",
          padding: "30px 40px",
          borderRadius: "8px",
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
          textAlign: "center",
          width: "380px",
          maxWidth: "90%",
          zIndex: 2,
          position: "relative",
        }}
      >
        <div className="logo-wrapper" style={{ marginBottom: "15px" }}>
          <img
            src="/Logo MTS.jpg"
            alt="Logo Guru Cerdas"
            style={{
              width: "80px",
              height: "80px",
              objectFit: "contain",
              margin: "0 auto",
              display: "block",
            }}
          />
        </div>
        <h1
          className="app-title"
          style={{
            fontSize: "24px",
            fontWeight: "bold",
            color: "#2e8b57",
            margin: "0 0 5px 0",
          }}
        >
          Guru Cerdas E-Learning
        </h1>
        <p
          className="tagline"
          style={{ fontSize: "14px", color: "#555", margin: "0 0 25px 0" }}
        >
          Silahkan Masuk Untuk Melanjutkan
        </p>

        <form
          className="login-form"
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "15px" }}
        >
          <div className="input-group" style={{ textAlign: "left" }}>
            <label
              htmlFor="id_guru"
              style={{
                display: "block",
                fontSize: "14px",
                color: "#333",
                marginBottom: "5px",
                fontWeight: "600",
              }}
            >
              ID Guru / Siswa
            </label>
            <input
              type="text"
              id="id_guru"
              placeholder="Masukkan ID Guru atau Siswa"
              value={idGuru}
              onChange={(e) => setIdGuru(e.target.value)}
              style={{
                width: "calc(100% - 20px)",
                padding: "10px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                fontSize: "16px",
                backgroundColor: "#f0f0f0",
              }}
            />
          </div>
          <div className="input-group" style={{ textAlign: "left" }}>
            <label
              htmlFor="kata_sandi"
              style={{
                display: "block",
                fontSize: "14px",
                color: "#333",
                marginBottom: "5px",
                fontWeight: "600",
              }}
            >
              Kata Sandi
            </label>
            <input
              type="password"
              id="kata_sandi"
              placeholder="Masukkan Kata Sandi Anda"
              value={kataSandi}
              onChange={(e) => setKataSandi(e.target.value)}
              style={{
                width: "calc(100% - 20px)",
                padding: "10px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                fontSize: "16px",
                backgroundColor: "#f0f0f0",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: "#2ecc71",
              color: "white",
              border: "none",
              padding: "12px 20px",
              borderRadius: "5px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
              marginTop: "20px",
              transition: "background-color 0.3s ease",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}


// ====================================================================
// 3. KOMPONEN: CLASS SELECTION
// ====================================================================
function ClassSelection({
  onLogout,
  selectedLevel,
  onSelectLevel,
  onSelectDetailClass,
  user,         // ⬅️ TERIMA USER
}) {
  const classesToShow = selectedLevel ? allClassDetails[selectedLevel] : [];

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        minHeight: "100vh",
        backgroundColor: "#e6e6e6",
        color: "#333",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "15px 30px",
          backgroundColor: "white",
          borderBottom: "1px solid #ddd",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "20px",
              fontWeight: "bold",
              color: "#2e8b57",
              margin: 0,
            }}
          >
            Guru Cerdas E-Learning
          </h1>
          <p style={{ fontSize: "14px", color: "#777", margin: "2px 0 0 0" }}>
          Selamat Datang,{" "}
          <span style={{ fontWeight: "bold" }}>
          {user ? user.nama_lengkap : "Guru"} 
          </span>
          </p>
        </div>
        <button
          onClick={onLogout}
          style={{
            backgroundColor: "#e74c3c",
            color: "white",
            border: "none",
            padding: "8px 15px",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          <FontAwesomeIcon icon={faSignOutAlt} style={{ marginRight: "5px" }} />{" "}
          Exit
        </button>
      </header>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "30px",
          gap: "30px",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            padding: "40px 60px",
            borderRadius: "5px",
            boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
            width: "1000px",
            maxWidth: "95%",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              margin: "0 0 5px 0",
              color: "#333",
            }}
          >
            Pilih Jenjang Kelas
          </h2>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "20px",
              marginTop: "20px",
            }}
          >
            {["Kelas 7", "Kelas 8", "Kelas 9"].map((level) => (
              <button
                key={level}
                onClick={() => onSelectLevel(level)}
                style={{
                  backgroundColor:
                    selectedLevel === level ? "#2e8b57" : "#f0f0f0",
                  color: selectedLevel === level ? "white" : "#555",
                  border: `1px solid ${
                    selectedLevel === level ? "#2e8b57" : "#ccc"
                  }`,
                  padding: "15px 30px",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
        {selectedLevel && (
          <div
            style={{ width: "1000px", maxWidth: "90%", textAlign: "center" }}
          >
            <h2
              style={{ fontSize: "20px", fontWeight: "bold", margin: "20px 0" }}
            >
              Pilih Kelas - {selectedLevel}
            </h2>
            <div
              style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {classesToShow.map((cls) => (
                <div
                  key={cls}
                  onClick={() => onSelectDetailClass(cls)}
                  style={{
                    backgroundColor: "white",
                    padding: "25px",
                    width: "180px",
                    borderRadius: "10px",
                    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      color: "#333",
                    }}
                  >
                    {cls}
                  </h3>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ====================================================================
// 4. KOMPONEN: MODAL BUAT TUGAS
// ====================================================================

// ====================================================================
// 5. KOMPONEN: TASK LIST (UPDATE PIXEL PERFECT SESUAI GAMBAR)
// ====================================================================
function TaskList({ onLogout, onBack, onCreateTask, tasks, user }) {
  // === state baru untuk modal pengumpulan ===
  const [showSubmissions, setShowSubmissions] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [activeTask, setActiveTask] = useState(null);
  const [loadingSubs, setLoadingSubs] = useState(false);


  // Style Helper untuk Badge
  const getBadgeStyle = (type) => {
    const baseStyle = {
      padding: "5px 15px",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: "bold",
      color: "white",
      display: "inline-block",
      marginLeft: "10px",
    };

    if (type === "subject") return { ...baseStyle, backgroundColor: "#8da4f7" }; // Ungu/Biru muda
    if (type === "deadline")
      return { ...baseStyle, backgroundColor: "#f28b82" }; // Merah muda
    return baseStyle;
  };

  // ambil data pengumpulan dari backend
  const handleOpenSubmissions = async (task) => {
    setActiveTask(task);
    setShowSubmissions(true);
    setLoadingSubs(true);

    try {
      const res = await fetch(
        `http://localhost:3000/api/tasks/${task.id}/submissions`
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || "Gagal mengambil data pengumpulan.");
        setSubmissions([]);
      } else {
        setSubmissions(data.submissions || []);
      }
    } catch (err) {
      console.error("Gagal ambil submissions:", err);
      alert("Gagal koneksi ke server.");
      setSubmissions([]);
    } finally {
      setLoadingSubs(false);
    }
  };

  const handleCloseSubmissions = () => {
    setShowSubmissions(false);
    setActiveTask(null);
    setSubmissions([]);
  };

  return (
    <>
      <div
        className="task-list-page"
        style={{
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
          minHeight: "100vh",
          backgroundColor: "#e5e5e5",
          color: "#333",
        }}
      >
        {/* --- HEADER --- */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "15px 40px",
            backgroundColor: "white",
            boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
          }}
        >
          <div className="header-left">
            <h1
              style={{
                fontSize: "22px",
                fontWeight: "bold",
                color: "#009444",
                margin: 0,
              }}
            >
              Guru Cerdas E-Learning
            </h1>
            <p
              style={{
                fontSize: "12px",
                color: "#666",
                margin: "2px 0 0 0",
                fontWeight: "500",
              }}
            >
              Selamat Datang,{" "}
              <span style={{ fontWeight: "bold", color: "#333" }}>
                {user ? user.nama_lengkap : "Guru"}
              </span>
            </p>
          </div>
          <button
            onClick={onLogout}
            style={{
              backgroundColor: "#ef4444",
              color: "white",
              border: "none",
              padding: "10px 20px",
              borderRadius: "5px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <LogOut size={18} /> Exit
          </button>
        </header>

        {/* --- KONTEN UTAMA --- */}
        <div
          className="main-container"
          style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}
        >
          {/* SECTION TITLE & ACTION BUTTON */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "30px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {/* Tombol Back */}
              <button
                onClick={onBack}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#666",
                }}
                title="Kembali"
              >
                <FontAwesomeIcon icon={faArrowLeft} />
              </button>
              <h2
                style={{
                  fontSize: "28px",
                  fontWeight: "bold",
                  margin: 0,
                  color: "black",
                }}
              >
                Daftar Tugas Anda
              </h2>
            </div>

            <button
              onClick={onCreateTask}
              style={{
                backgroundColor: "#009444",
                color: "white",
                border: "none",
                padding: "12px 25px",
                borderRadius: "5px",
                cursor: "pointer",
                fontSize: "16px",
                fontWeight: "bold",
                boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
                display: "flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              Buat Tugas Baru
            </button>
          </div>

          {/* TASK CARD LIST */}
          <div className="task-list">
            {tasks.map((task, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: "white",
                  borderRadius: "8px",
                  padding: "30px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  marginBottom: "20px",
                }}
              >
                {/* Card Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "20px",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "20px",
                      fontWeight: "bold",
                      color: "#4b5563",
                      margin: 0,
                    }}
                  >
                    {task.title}
                  </h3>
                  <div style={{ display: "flex" }}>
                    <span style={getBadgeStyle("subject")}>
                      {task.mapel || task.subject}
                    </span>
                    <span style={getBadgeStyle("deadline")}>
                      Tenggat: {task.tenggat || task.deadline}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div
                  style={{
                    fontSize: "16px",
                    color: "#4b5563",
                    marginBottom: "40px",
                    lineHeight: "1.6",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {task.description}
                </div>

                {/* Card Footer */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      color: "#6b7280",
                      fontSize: "16px",
                    }}
                  >
                    <Users
                      size={24}
                      fill="black"
                      color="black"
                      style={{ marginRight: "10px" }}
                    />
                    <span>{task.submission_count ?? 0} Siswa Mengerjakan</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "15px",
                    }}
                  >
                    <button
                      onClick={() => handleOpenSubmissions(task)}
                      style={{
                        backgroundColor: "#8da4f7",
                        color: "white",
                        border: "none",
                        padding: "10px 20px",
                        borderRadius: "5px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        fontSize: "14px",
                      }}
                    >
                      Kelola Pengumpulan
                    </button>
                    <div style={{ cursor: "pointer", padding: "5px" }}>
                      <FileEdit size={24} color="#333" strokeWidth={2} />
                    </div>
                    <div style={{ cursor: "pointer", padding: "5px" }}>
                      <Trash2 size={24} color="#333" strokeWidth={2} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* === MODAL LIHAT PENGUMPULAN === */}
      {showSubmissions && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 2000,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              width: "700px",
              maxWidth: "95%",
              borderRadius: "10px",
              padding: "20px 25px",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            <h3 style={{ marginTop: 0, marginBottom: "10px" }}>
              Pengumpulan: {activeTask ? activeTask.title : ""}
            </h3>
            {loadingSubs ? (
              <p>Sedang memuat data pengumpulan...</p>
            ) : submissions.length === 0 ? (
              <p>Belum ada siswa yang mengumpulkan tugas.</p>
            ) : (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "14px",
                }}
              >
                <thead>
                  <tr>
                    <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                      No
                    </th>
                    <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                      Siswa
                    </th>
                    <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                      Jawaban
                    </th>
                    <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                      Lampiran
                    </th>
                    <th style={{ borderBottom: "1px solid #ddd", padding: 8 }}>
                      Waktu
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub, idx) => (
                    <tr key={sub.id || idx}>
                      <td
                        style={{
                          borderBottom: "1px solid #eee",
                          padding: 8,
                          textAlign: "center",
                        }}
                      >
                        {idx + 1}
                      </td>
                      <td
                        style={{
                          borderBottom: "1px solid #eee",
                          padding: 8,
                        }}
                      >
                        {sub.nama_siswa || sub.username || `ID: ${sub.user_id}`}
                      </td>
                      <td
                        style={{
                          borderBottom: "1px solid #eee",
                          padding: 8,
                          maxWidth: 250,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {sub.answer_text || "-"}
                      </td>
                      <td
                        style={{
                          borderBottom: "1px solid #eee",
                          padding: 8,
                        }}
                      >
                        {sub.file_path ? (
                          <a
                            href={`http://localhost:3000/uploads/${sub.file_path}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {sub.file_original_name || "Lihat File"}
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td
                        style={{
                          borderBottom: "1px solid #eee",
                          padding: 8,
                        }}
                      >
                        {sub.submitted_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <div
              style={{
                marginTop: "15px",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                onClick={handleCloseSubmissions}
                style={{
                  backgroundColor: "#e5e7eb",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


// ====================================================================
// 6. MAIN APP (LOGIC UTAMA)
// ====================================================================
function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState("admin");
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [tasks, setTasks] = useState([]); // sumber data dari database
  const [loggedInUser, setLoggedInUser] = useState(null); // ⬅️ TAMBAH INI

  const STORAGE_KEY = "guruCerdasState";
  const LOADING_DELAY = 1000;

  // 🔹 AMBIL TUGAS DARI BACKEND
  const fetchTasks = async (kelasFilter = null) => {
    try {
      let url = "http://localhost:3000/api/tasks";

      if (kelasFilter) {
        const params = new URLSearchParams({ kelas: kelasFilter });
        url += `?${params.toString()}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error("Gagal ambil tugas:", err);
    }
  };

  // Fungsi Navigasi
  const navigateWithDelay = (targetPage, stateUpdates = () => {}) => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentPage(targetPage);
      stateUpdates();
      saveToLocalStorage(targetPage);
      setIsLoading(false);
    }, LOADING_DELAY);
  };

  const saveToLocalStorage = (
    page,
    level = selectedLevel,
    subject = selectedSubject
  ) => {
    const stateToSave = {
      currentPage: page,
      selectedLevel: level,
      selectedSubject: subject,
      isLoggedIn: page !== "login",
      role: loggedInUser?.role || null,
    };
    if (page === "login") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  };

  // Initial Load
  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    setIsLoading(true);
  
    setTimeout(() => {
      if (savedState) {
        const parsed = JSON.parse(savedState);
  
        if (parsed.isLoggedIn) {
          setCurrentPage(parsed.currentPage);
          setSelectedLevel(parsed.selectedLevel);
          setSelectedSubject(parsed.selectedSubject);
        } else {
          setCurrentPage("login");
        }
      } else {
        setCurrentPage("login");
      }
  
      setIsLoading(false);
    }, LOADING_DELAY);
  }, []);
  

  // Handlers
  const handleLoginSuccess = (userFromBackend) => {
    console.log("🔥 LOGIN SUCCESS DATA:", userFromBackend);
    console.log("🔥 ROLE:", userFromBackend.role);
  
    setLoggedInUser(userFromBackend);
  
    if (userFromBackend.role === "admin") {
      console.log("➡️ MASUK ADMIN DASHBOARD");
      navigateWithDelay("admin");
  
    } else if (userFromBackend.role === "guru") {
      console.log("➡️ MASUK GURU DASHBOARD");
      navigateWithDelay("selectClass");
  
    } else if (userFromBackend.role === "siswa") {
      console.log("➡️ MASUK SISWA DASHBOARD");
      navigateWithDelay("studentDashboard");
  
    } else {
      console.log("⚠️ ROLE TIDAK DIKENAL");
    }
  };
  
  const handleLogout = () =>
    navigateWithDelay("login", () => {
      setLoggedInUser(null);         // kosongkan user saat logout
      setSelectedLevel(null);
      setSelectedSubject(null);
    });

  const handleSelectLevel = (level) => {
    const newLevel = level === selectedLevel ? null : level;
    setSelectedLevel(newLevel);
    saveToLocalStorage(currentPage, newLevel, selectedSubject);
  };

  // convert "7 A" -> "7A"
const normalizeClass = (cls) => cls.replace(/\s+/g, "");


  const handleSelectDetailClass = (className) => {
    navigateWithDelay("taskList", () => {
      setSelectedSubject(className);

      fetchTasks(normalizeClass(className)); // kirim "7A" ke backend

      setTimeout(
        () => saveToLocalStorage("taskList", selectedLevel, className),
        0
      );
    });
  };

  const handleBackToClasses = () => {
    navigateWithDelay("selectClass", () => {
      setSelectedSubject(null);
      setTimeout(
        () => saveToLocalStorage("selectClass", selectedLevel, null),
        0
      );
    });
  };

  const handleOpenCreateTask = () => setCurrentPage("createTask");
  const handleCloseCreateTask = () => setCurrentPage("taskList");

  const handleSaveTask = async (taskData) => {
    console.log("TASK DATA:", taskData); // 🔍 DEBUG
  
    const res = await fetch("http://localhost:3000/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: taskData.title,
        subject_id: Number(taskData.subject_id), // 🔥 PAKSA NUMBER
        description: taskData.description,
        deadline: taskData.deadline,
        kelas: taskData.kelas || null, // ✅ AMAN
        created_by: loggedInUser.id,
      }),
    });
  
    const data = await res.json();
    console.log("SERVER RESPONSE:", data); // 🔍 DEBUG
  
    if (!res.ok) {
      alert(data.message || "Gagal menyimpan tugas");
      return;
    }
  
    alert("Tugas berhasil disimpan");
  
    // 🔥 guru → ambil tugas miliknya
    fetchTasks();
    setCurrentPage("taskList");
  };
  
    
  
// ===============================
// RENDER CONTENT (FINAL & BENAR)
// ===============================
let content;

// 1️⃣ BELUM LOGIN → LOGIN PAGE
if (!loggedInUser) {
  content = <LoginForm onLoginSuccess={handleLoginSuccess} />;

// 2️⃣ ADMIN → ADMIN DASHBOARD
} else if (loggedInUser.role === "admin") {
  content = (
    <AdminDashboard
      user={loggedInUser}
      onLogout={handleLogout}
    />
  );

// 3️⃣ SISWA
} else if (loggedInUser.role === "siswa") {
  content = (
    <StudentDashboard
      user={loggedInUser}
      onLogout={handleLogout}
    />
  );

// 4️⃣ GURU
} else if (loggedInUser.role === "guru") {

  // Navigasi internal guru
  if (currentPage === "selectClass") {
    content = (
      <ClassSelection
        onLogout={handleLogout}
        selectedLevel={selectedLevel}
        onSelectLevel={handleSelectLevel}
        onSelectDetailClass={handleSelectDetailClass}
        allClassDetails={allClassDetails}
        user={loggedInUser}
      />
    );

  } else if (currentPage === "taskList" || currentPage === "createTask") {
    content = (
      <>
        <TaskList
          onLogout={handleLogout}
          onBack={handleBackToClasses}
          onCreateTask={handleOpenCreateTask}
          tasks={tasks}
          user={loggedInUser}
        />

        {currentPage === "createTask" && (
          <CreateTaskForm
            onCancel={handleCloseCreateTask}
            onSave={handleSaveTask}
          />
        )}
      </>
    );

  } else {
    // default guru page
    content = (
      <ClassSelection
        onLogout={handleLogout}
        selectedLevel={selectedLevel}
        onSelectLevel={handleSelectLevel}
        onSelectDetailClass={handleSelectDetailClass}
        allClassDetails={allClassDetails}
        user={loggedInUser}
      />
    );
  }

// 5️⃣ ROLE TIDAK DIKENAL
} else {
  content = (
    <div style={{ padding: 40 }}>
      <h2>Role tidak dikenali</h2>
    </div>
  );
}


  return (
    <>
      {isLoading && <GlobalLoader />}
      {content}
    </>
  );
}

export default App;
