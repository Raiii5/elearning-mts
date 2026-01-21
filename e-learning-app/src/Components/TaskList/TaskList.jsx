import React from "react";
import "./ClassSelection.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSignOutAlt } from "@fortawesome/free-solid-svg-icons";

// Data allClassDetails sekarang DITERIMA dari App.jsx
function ClassSelection({
  onLogout,
  selectedLevel,
  onSelectLevel,
  onSelectDetailClass,
  allClassDetails,
  user,             // ⬅️ TERIMA USER DI SINI
}) {
  const classesToShow = selectedLevel ? allClassDetails[selectedLevel] : [];

  const renderLevelButtons = () => {
    const levels = Object.keys(allClassDetails);
    return (
      <div className="class-buttons-container">
        {levels.map((level) => (
          <button
            key={level}
            className={`class-btn ${selectedLevel === level ? "active" : ""}`}
            onClick={() => onSelectLevel(level)}
          >
            {level}
          </button>
        ))}
      </div>
    );
  };

  const renderClassDetails = () => (
    <div className="detail-section">
      <h2 className="detail-title">Pilih Kelas - {selectedLevel}</h2>

      <div className="class-detail-container">
        {classesToShow.map((className) => (
          <div
            key={className}
            className="class-detail-card"
            onClick={() => onSelectDetailClass(className)}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = "0 0 0 3px #2ecc71";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "0 4px 10px rgba(0,0,0,0.1)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <h3 className="card-title">{className}</h3>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="class-selection-page">
      {/* --- HEADER --- */}
      <header className="header">
        <div className="header-left">
          <h1 className="logo-text">Guru Cerdas E-Learning</h1>
          <p className="greeting-text">
            Selamat Datang,{" "}
            <strong>{user?.nama_lengkap || "Guru"}</strong>
          </p>
        </div>
        <button className="exit-btn" onClick={onLogout}>
          <FontAwesomeIcon icon={faSignOutAlt} /> Exit
        </button>
      </header>

      {/* --- KONTEN UTAMA --- */}
      <div className="main-content-selection">
        <div className="selection-box">
          <h2 className="selection-title">Pilih Jenjang Kelas</h2>
          <p className="selection-subtitle">
            Pilih Jenjang untuk melihat atau membuat kelas baru
          </p>
          {renderLevelButtons()}
        </div>

        {selectedLevel && renderClassDetails()}
      </div>
    </div>
  );
}

export default ClassSelection;
