import React from "react";
import "./SubjectSelection.css";
import { faArrowLeft, faSignOutAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// Komponen placeholder agar App.jsx tidak error
function SubjectSelection({
  onLogout,
  onBack,
  selectedClass,
  onSelectSubject,
}) {
  // Header minimalis agar tampilan tidak kosong
  const Header = () => (
    <header
      className="header"
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "15px 30px",
        backgroundColor: "white",
        borderBottom: "1px solid #ddd",
      }}
    >
      <div className="header-left">
        <h1
          className="logo-text"
          style={{ color: "#2e8b57", fontSize: "20px", margin: 0 }}
        >
          Guru Cerdas E-Learning
        </h1>
        <p
          className="greeting-text"
          style={{ fontSize: "14px", color: "#777", margin: 0 }}
        >
          Selamat Datang, **Ibu Anifa**
        </p>
      </div>
      <button
        className="exit-btn"
        onClick={onLogout}
        style={{
          backgroundColor: "#e74c3c",
          color: "white",
          border: "none",
          padding: "8px 15px",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        <FontAwesomeIcon icon={faSignOutAlt} /> Exit
      </button>
    </header>
  );

  return (
    <div
      style={{
        backgroundColor: "#e6e6e6",
        minHeight: "100vh",
        textAlign: "center",
      }}
    >
      <Header />
      <div
        style={{
          padding: "50px 20px",
          backgroundColor: "white",
          margin: "30px auto",
          width: "80%",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
        }}
      >
        <h2>HALAMAN PEMILIHAN MATA PELAJARAN</h2>
        <p>
          Ini adalah tampilan placeholder. Kelas yang dipilih: **{selectedClass}
          **
        </p>
        <button
          onClick={onBack}
          style={{
            padding: "10px 20px",
            backgroundColor: "#555",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            marginRight: "10px",
          }}
        >
          <FontAwesomeIcon icon={faArrowLeft} /> Kembali ke Pemilihan Kelas
        </button>
      </div>
    </div>
  );
}

export default SubjectSelection;
