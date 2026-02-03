// ============================
// server.js (FINAL CLEAN)
// ============================

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// ============================
// MIDDLEWARE GLOBAL
// ============================
app.use(express.json());
app.use(cors({
    origin: "*", 
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ============================
// DATABASE SQLITE
// ============================
const dbPath = path.join(__dirname, "database.sqlite");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("❌ Gagal konek DB:", err.message);
  else console.log("✅ SQLite terhubung:", dbPath);
});

// ============================
// CREATE TABLES
// ============================
db.serialize(() => {
  // USERS
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nama_lengkap TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','guru','siswa')),
      kelas TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // SUBJECTS
  db.run(`
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // TASKS
  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT,
      deadline TEXT,
      kelas TEXT,
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // SUBMISSIONS
  db.run(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      answer_text TEXT,
      file_path TEXT,
      file_original_name TEXT,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// ============================
// ADMIN MIDDLEWARE
// ============================
function requireAdmin(req, res, next) {
  // 🔓 DEV MODE: sementara izinkan semua request
  next();
}



// ============================
// FILE UPLOAD
// ============================
const uploadFolder = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder);

const storage = multer.diskStorage({
  destination: uploadFolder,
  filename: (req, file, cb) => {
    const name = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, name);
  },
});
const upload = multer({ storage });

// ============================
// AUTH
// ============================
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;

  db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
    if (!user) {
      return res.status(401).json({ success: false, message: "User tidak ditemukan" });
    }

    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: "Password salah" });
    }

    const { password_hash, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  });
});

// ============================
// USERS (ADMIN ONLY)
// ============================
app.get("/api/users", requireAdmin, (req, res) => {
  db.all("SELECT id, username, nama_lengkap, role, kelas FROM users", [], (err, rows) => {
    res.json({ success: true, users: rows });
  });
});

app.post("/api/users", requireAdmin, (req, res) => {
  const { username, password, nama_lengkap, role, kelas } = req.body;
  const hash = bcrypt.hashSync(password, 10);
  const kelasVal = role === "siswa" ? kelas : null;

  db.run(
    `INSERT INTO users (username,password_hash,nama_lengkap,role,kelas)
     VALUES (?,?,?,?,?)`,
    [username, hash, nama_lengkap, role, kelasVal],
    function (err) {
      if (err) {
        return res.status(400).json({ success: false, message: "Username sudah ada" });
      }
      res.json({ success: true, user_id: this.lastID });
    }
  );
});

app.delete("/api/users/:id", requireAdmin, (req, res) => {
  db.run("DELETE FROM users WHERE id = ?", [req.params.id], () => {
    res.json({ success: true });
  });
});

// ============================
// IMPORT CSV (ADMIN)
// ============================
app.post("/api/users/import-csv", requireAdmin, upload.single("file"), (req, res) => {
  const results = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (row) => results.push(row))
    .on("end", () => {
      const stmt = db.prepare(`
        INSERT INTO users (username,password_hash,nama_lengkap,role,kelas)
        VALUES (?,?,?,?,?)
      `);

      results.forEach((r) => {
        if (!r.username || !r.password || !r.role) return;
        const hash = bcrypt.hashSync(r.password, 10);
        const kelas = r.role === "siswa" ? r.kelas : null;
        stmt.run(r.username, hash, r.nama_lengkap, r.role, kelas);
      });

      stmt.finalize();
      fs.unlinkSync(req.file.path);
      res.json({ success: true, total_rows: results.length });
    });
});

// ============================
// SUBJECTS
// ============================
app.get("/api/subjects", (req, res) => {
  db.all(
    "SELECT id, name, code, description, color FROM subjects ORDER BY name ASC",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Gagal mengambil mata pelajaran",
        });
      }
      res.json({ success: true, subjects: rows });
    }
  );
});


// ============================
// TASKS
// ============================
app.get("/api/tasks", (req, res) => {
  const { kelas, created_by, subject_id, user_id } = req.query;

  let query = `
    SELECT
      t.id,
      t.title,
      t.description,
      t.deadline,
      t.kelas,
      t.created_by,
      t.created_at,

      s.id AS subject_id,
      s.name AS subject_name,
      s.color AS subject_color,

      CASE
        WHEN sb.id IS NULL THEN 0
        ELSE 1
      END AS is_submitted,

      (
        SELECT COUNT(*)
        FROM submissions s2
        WHERE s2.task_id = t.id
      ) AS submission_count

    FROM tasks t
    JOIN subjects s ON s.id = t.subject_id
    LEFT JOIN submissions sb
      ON sb.task_id = t.id
      AND sb.user_id = ?
    WHERE 1=1
  `;

  const params = [user_id || 0];

  // 🔹 filter kelas siswa
  if (kelas) {
    query += ` AND (t.kelas = ? OR t.kelas IS NULL)`;
    params.push(kelas);
  }

  // 🔹 filter mapel
  if (subject_id) {
    query += ` AND t.subject_id = ?`;
    params.push(subject_id);
  }

  // 🔹 filter guru
  if (created_by) {
    query += ` AND t.created_by = ?`;
    params.push(created_by);
  }

  query += ` ORDER BY t.created_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error("GET TASKS ERROR:", err);
      return res.status(500).json({
        success: false,
        message: "Gagal mengambil data tugas",
      });
    }

    res.json({
      success: true,
      tasks: rows,
    });
  });
});




app.post("/api/tasks", (req, res) => {
  const { title, subject_id, description, deadline, kelas, created_by } = req.body;

  if (!title || !subject_id || !created_by) {
    return res.status(400).json({
      success: false,
      message: "title dan subject wajib diisi",
    });
  }

  db.run(
    `INSERT INTO tasks (title, subject_id, description, deadline, kelas, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, subject_id, description, deadline, kelas, created_by],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({
          success: false,
          message: "Gagal menyimpan tugas",
        });
      }

      res.json({
        success: true,
        task: {
          id: this.lastID,
          title,
          subject_id,
          description,
          deadline,
          kelas,
        },
      });
    }
  );
});


// ============================
// SUBMISSIONS (LOCK SUBMIT)
// ============================
app.post("/api/tasks/:id/submit", upload.single("file"), (req, res) => {
  const task_id = req.params.id;
  const { user_id, answer_text } = req.body;
  const file = req.file;

  if (!user_id) {
    return res.status(400).json({
      success: false,
      message: "User tidak valid",
    });
  }

  // 🔒 CEK SUDAH SUBMIT ATAU BELUM
  db.get(
    `SELECT id FROM submissions WHERE task_id = ? AND user_id = ?`,
    [task_id, user_id],
    (err, row) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          success: false,
          message: "Gagal cek submission",
        });
      }

      // ❌ SUDAH PERNAH SUBMIT
      if (row) {
        return res.status(400).json({
          success: false,
          message: "Tugas ini sudah dikumpulkan",
        });
      }

      // ✅ SIMPAN SUBMISSION
      db.run(
        `INSERT INTO submissions 
          (task_id, user_id, answer_text, file_path, file_original_name)
         VALUES (?, ?, ?, ?, ?)`,
        [
          task_id,
          user_id,
          answer_text,
          file?.filename || null,
          file?.originalname || null,
        ],
        function (err) {
          if (err) {
            console.error(err);
            return res.status(500).json({
              success: false,
              message: "Gagal menyimpan jawaban",
            });
          }

          res.json({
            success: true,
            submission_id: this.lastID,
          });
        }
      );
    }
  );
});


// GET submissions untuk 1 tugas (guru)
app.get("/api/tasks/:taskId/submissions", (req, res) => {
  const { taskId } = req.params;

  const sql = `
    SELECT 
      s.id,
      s.answer_text,
      s.file_path,
      s.file_original_name,
      s.submitted_at,
      s.score,
      s.teacher_note,
      s.graded_at,
      u.nama_lengkap,
      u.username,
      u.kelas
    FROM submissions s
    JOIN users u ON s.user_id = u.id
    WHERE s.task_id = ?
    ORDER BY s.submitted_at DESC
  `;

  db.all(sql, [taskId], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false });
    }
    res.json({ success: true, submissions: rows });
  });
});

// POST nilai tugas (guru)
app.post("/api/submissions/:id/grade", (req, res) => {
  const { id } = req.params;
  const { score, teacher_note } = req.body;

  const sql = `
    UPDATE submissions
    SET 
      score = ?,
      teacher_note = ?,
      graded_at = datetime('now')
    WHERE id = ?
  `;

  db.run(sql, [score, teacher_note, id], function (err) {
    if (err) {
      return res.status(500).json({ success: false });
    }
    res.json({ success: true });
  });
});

// ============================
// DEV ONLY – CREATE ADMIN
// ============================
app.get("/setup-admin", (req, res) => {
  const hash = bcrypt.hashSync("123456", 10);
  db.run(
    `
    INSERT OR IGNORE INTO users
    (username,password_hash,nama_lengkap,role)
    VALUES ('ADMIN01', ?, 'Admin Sistem', 'admin')
    `,
    [hash],
    () => {
      res.send("✅ ADMIN01 / 123456 siap digunakan");
    }
  );
});

// ============================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
