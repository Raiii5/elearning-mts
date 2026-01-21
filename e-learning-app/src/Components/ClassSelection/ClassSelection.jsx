import React, { useState } from "react";
import { LogOut } from "lucide-react"; // Ikon untuk tombol Exit

// =============================================================
// KOMPONEN 3: ClassSelection (SESUAI DESAIN BARU)
// =============================================================
function ClassSelection({ userName, onClassSelect, onBack }) {
  // Data kelas sesuai gambar (Kelas 7, 8, 9)
  const classes = ["Kelas 7", "Kelas 8", "Kelas 9"];

  return (
    <div className="cs-page-container">
      {/* HEADER */}
      <header className="cs-navbar">
        <div className="cs-brand-container">
          <h1 className="cs-brand-title">Guru Cerdas E-Learning</h1>
          <p className="cs-welcome-text">
            Selamat Datang, <strong>{userName}</strong>!
          </p>
        </div>
        <button onClick={onBack} className="cs-exit-button">
          <LogOut size={18} /> {/* Ikon Exit */}
          <span>Exit</span>
        </button>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="cs-main-content">
        <div className="cs-card">
          <h2 className="cs-card-title">Pilih Jenjang Kelas</h2>
          <p className="cs-card-subtitle">
            Pilih Jenjang untuk melihat atau membuat kelas baru
          </p>

          <div className="cs-button-group">
            {classes.map((className) => (
              <button
                key={className}
                className="cs-class-button"
                onClick={() => onClassSelect(className)}
              >
                {className}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* CSS KHUSUS UNTUK HALAMAN INI */}
      <style>{`
        /* Layout Halaman */
        .cs-page-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          font-family: 'Inter', sans-serif;
        }

        /* Navbar Styles */
        .cs-navbar {
          background-color: white;
          padding: 1rem 3rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .cs-brand-title {
          color: #009E4D; /* Warna hijau sesuai logo */
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
        }

        .cs-welcome-text {
          color: #666;
          font-size: 0.9rem;
          margin: 0.2rem 0 0 0;
        }

        .cs-exit-button {
          background-color: #EE4B4B; /* Warna merah tombol */
          color: white;
          border: none;
          padding: 0.6rem 1.5rem;
          border-radius: 6px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: background-color 0.2s;
        }

        .cs-exit-button:hover {
          background-color: #d63a3a;
        }

        /* Main Content & Card Styles */
        .cs-main-content {
          background-color: #E0E0E0; /* Background abu-abu muda */
          flex-grow: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2rem;
        }

        .cs-card {
          background-color: white;
          width: 100%;
          max-width: 900px;
          padding: 4rem 2rem;
          border-radius: 12px;
          text-align: center;
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }

        .cs-card-title {
          font-size: 2rem;
          font-weight: 700;
          color: #000;
          margin-bottom: 0.5rem;
        }

        .cs-card-subtitle {
          color: #757575;
          font-size: 1rem;
          margin-bottom: 3rem;
        }

        .cs-button-group {
          display: flex;
          justify-content: center;
          gap: 2rem;
          flex-wrap: wrap;
        }

        .cs-class-button {
          background-color: #D9D9D9; /* Warna abu-abu tombol */
          color: black;
          border: none;
          padding: 1rem 2.5rem;
          font-size: 1.25rem;
          font-weight: 700;
          border-radius: 8px;
          cursor: pointer;
          min-width: 160px;
          transition: transform 0.1s, background-color 0.2s;
        }

        .cs-class-button:hover {
          background-color: #c0c0c0;
          transform: translateY(-2px);
        }

        /* Responsiveness */
        @media (max-width: 600px) {
          .cs-navbar {
            padding: 1rem;
            flex-direction: column;
            gap: 1rem;
            text-align: center;
          }
          .cs-exit-button {
            width: 100%;
            justify-content: center;
          }
          .cs-button-group {
            flex-direction: column;
            gap: 1rem;
          }
          .cs-class-button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

// =============================================================
// KOMPONEN 4: TaskList (Daftar Tugas - Tetap Sama)
// =============================================================
function TaskList({ selectedSubject, onBack }) {
  const tasks = [
    {
      id: 1,
      title: "Ulangan Harian Bab 1: Bilangan Bulat",
      status: "Selesai",
      date: "10 Nov 2025",
    },
    {
      id: 2,
      title: "Tugas Proyek: Membuat Peta Konsep",
      status: "Belum Selesai",
      date: "25 Nov 2025",
    },
    {
      id: 3,
      title: "Materi Pembelajaran: Aljabar",
      status: "Belum Dibaca",
      date: "20 Nov 2025",
    },
  ];

  return (
    <div className="tl-container">
      <button onClick={onBack} className="tl-back-btn">
        ← Kembali
      </button>
      <h2>Daftar Tugas: {selectedSubject}</h2>
      <ul className="tl-list">
        {tasks.map((task) => (
          <li key={task.id} className="tl-item">
            <h4>{task.title}</h4>
            <span>{task.status}</span>
          </li>
        ))}
      </ul>
      <style>{`
        .tl-container { padding: 2rem; max-width: 800px; margin: 0 auto; }
        .tl-back-btn { border: none; background: none; color: #009E4D; cursor: pointer; margin-bottom: 1rem; font-weight: bold; }
        .tl-list { list-style: none; padding: 0; }
        .tl-item { background: white; padding: 1rem; margin-bottom: 1rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center; }
      `}</style>
    </div>
  );
}

// =============================================================
// KOMPONEN 2: SubjectSelection (Tetap Sama)
// =============================================================
function SubjectSelection({ selectedClass, onSubjectSelect, onBack }) {
  const subjects = [
    { name: "Matematika", icon: "➗", color: "#f39c12" },
    { name: "Bahasa Indonesia", icon: "🇮🇩", color: "#e74c3c" },
    { name: "Ilmu Pengetahuan Alam", icon: "🔬", color: "#2ecc71" },
  ];

  return (
    <div className="ss-container">
      <button onClick={onBack} className="ss-back-btn">
        ← Kembali ke Kelas
      </button>
      <h2>Mata Pelajaran - {selectedClass}</h2>
      <div className="ss-grid">
        {subjects.map((sub) => (
          <div
            key={sub.name}
            className="ss-card"
            onClick={() => onSubjectSelect(sub.name)}
            style={{ borderTop: `5px solid ${sub.color}` }}
          >
            <div style={{ fontSize: "2rem" }}>{sub.icon}</div>
            <p>{sub.name}</p>
          </div>
        ))}
      </div>
      <style>{`
        .ss-container { padding: 2rem; text-align: center; }
        .ss-back-btn { border: none; background: none; color: #009E4D; cursor: pointer; margin-bottom: 1rem; font-weight: bold; }
        .ss-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1.5rem; max-width: 800px; margin: 0 auto; }
        .ss-card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); cursor: pointer; transition: transform 0.2s; }
        .ss-card:hover { transform: translateY(-5px); }
      `}</style>
    </div>
  );
}

// =============================================================
// KOMPONEN 1: LoginForm (Tetap Sama tapi nama user diperbarui)
// =============================================================
function LoginForm({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulasi Login
    if (username && password) {
      // Default nama sesuai gambar desain
      onLoginSuccess({ name: "Ibu Ani", role: "teacher" });
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <h2 className="login-title">Guru Cerdas E-Learning</h2>
        <p>Silakan Masuk Untuk Melanjutkan</p>
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <input
            className="login-input"
            type="text"
            placeholder="ID Guru"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            className="login-input"
            type="password"
            placeholder="Kata Sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="login-btn" type="submit">
            Masuk
          </button>
        </form>
      </div>
      <style>{`
        .login-wrapper { display: flex; justify-content: center; align-items: center; min-height: 100vh; background: url('/Background Sekolah.jpg') no-repeat center center/cover; }
        .login-box { background: white; padding: 2.5rem; border-radius: 12px; width: 100%; max-width: 400px; text-align: center; box-shadow: 0 8px 20px rgba(0,0,0,0.2); }
        .login-title { color: #2c3e50; margin-bottom: 0.5rem; }
        .login-input { padding: 0.8rem; border: 1px solid #ccc; border-radius: 6px; background: #f9f9f9; }
        .login-btn { padding: 0.8rem; background: #2ecc71; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; }
        .login-btn:hover { background: #27ae60; }
      `}</style>
    </div>
  );
}

// =============================================================
// APP UTAMA
// =============================================================
function App() {
  // MODIFIKASI: Default state menjadi 'class' agar Anda bisa langsung melihat hasilnya
  const [currentPage, setCurrentPage] = useState("class");
  // MODIFIKASI: Default user data agar nama "Ibu Ani" muncul tanpa login
  const [userData, setUserData] = useState({
    name: "Ibu Ani",
    role: "teacher",
  });

  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const handleLoginSuccess = (user) => {
    setUserData(user);
    setCurrentPage("class");
  };

  const handleBack = () => {
    // Jika tombol Exit ditekan, kembali ke login dan reset user
    if (currentPage === "class") {
      setUserData(null);
      setCurrentPage("login");
    } else if (currentPage === "subject") {
      setSelectedClass(null);
      setCurrentPage("class");
    } else if (currentPage === "tasks") {
      setSelectedSubject(null);
      setCurrentPage("subject");
    }
  };

  return (
    <div className="app-root">
      {currentPage === "login" && (
        <LoginForm onLoginSuccess={handleLoginSuccess} />
      )}

      {currentPage === "class" && (
        <ClassSelection
          userName={userData?.name || "User"}
          onClassSelect={(cls) => {
            setSelectedClass(cls);
            setCurrentPage("subject");
          }}
          onBack={handleBack}
        />
      )}

      {currentPage === "subject" && (
        <SubjectSelection
          selectedClass={selectedClass}
          onSubjectSelect={(sub) => {
            setSelectedSubject(sub);
            setCurrentPage("tasks");
          }}
          onBack={handleBack}
        />
      )}

      {currentPage === "tasks" && (
        <TaskList selectedSubject={selectedSubject} onBack={handleBack} />
      )}

      {/* Global Reset */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Inter', sans-serif; }
        body { background-color: #f0f4f8; }
      `}</style>
    </div>
  );
}

export default App;
