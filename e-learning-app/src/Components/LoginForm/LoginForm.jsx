import React, { useState } from "react";
import "./LoginForm.css";

function LoginForm() {
  const [idGuru, setIdGuru] = useState("");
  const [kataSandi, setKataSandi] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault(); // cegah reload halaman
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: idGuru,     // dikirim ke backend sebagai "username"
          password: kataSandi,  // dikirim ke backend sebagai "password"
        }),
      });

      const data = await response.json();

      // ❌ JIKA LOGIN GAGAL (user tidak ada / password salah / error lain)
      if (!response.ok || !data.success) {
        alert(data.message || "Login gagal. Periksa ID dan Kata Sandi.");
        return; // stop di sini, jangan lanjut ke “berhasil”
      }

      // ✅ LOGIN BERHASIL
      alert(
        `Selamat datang, ${data.user.nama_lengkap} (role: ${data.user.role})`
      );

      // TODO: nanti di sini bisa diarahkan ke halaman lain (dashboard, dll)
      // misalnya kalau sudah pakai react-router:
      // navigate("/dashboard");
    } catch (error) {
      console.error("Error saat login:", error);
      alert("Terjadi kesalahan koneksi ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="background-overlay"></div>

      <div className="login-container">
        <div className="logo-wrapper">
          <img
            src="/Logo MTS.jpg"
            alt="Logo Guru Cerdas"
            className="app-logo"
          />
        </div>

        <h1 className="app-title">Guru Cerdas E-Learning</h1>
        <p className="tagline">Silahkan Masuk Untuk Melanjutkan</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="id_guru">ID Guru / Siswa</label>
            <input
              type="text"
              id="id_guru"
              name="id_guru"
              placeholder="Masukkan ID Guru atau Siswa"
              value={idGuru}
              onChange={(e) => setIdGuru(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="kata_sandi">Kata Sandi</label>
            <input
              type="password"
              id="kata_sandi"
              name="kata_sandi"
              placeholder="Masukkan Kata Sandi Anda"
              value={kataSandi}
              onChange={(e) => setKataSandi(e.target.value)}
            />
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginForm;
