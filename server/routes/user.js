const router = require("express").Router();
const bcrypt = require("bcrypt");
const db = require("../db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// GET /api/user - pimpinan
router.get("/", auth, role("pimpinan"), async (req, res) => {
  const [rows] = await db.query(
    "SELECT id, nama, email, no_hp, role, created_at FROM users ORDER BY role, nama",
  );
  res.json(rows);
});

// POST /api/user - pimpinan
router.post("/", auth, role("pimpinan"), async (req, res) => {
  const { nama, email, password, no_hp, role: userRole } = req.body;
  if (!nama || !email || !password || !userRole)
    return res.status(400).json({ message: "Data tidak lengkap" });

  const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [
    email,
  ]);
  if (existing.length)
    return res.status(400).json({ message: "Email sudah terdaftar" });

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    "INSERT INTO users (nama, email, password, no_hp, role) VALUES (?, ?, ?, ?, ?)",
    [nama, email, hash, no_hp, userRole],
  );
  res.json({ message: "User berhasil ditambahkan" });
});

// PATCH /api/user/:id - pimpinan
router.patch("/:id", auth, role("pimpinan"), async (req, res) => {
  const { nama, no_hp, role: userRole, password } = req.body;
  const fields = [];
  const values = [];

  if (nama) {
    fields.push("nama = ?");
    values.push(nama);
  }
  if (no_hp !== undefined) {
    fields.push("no_hp = ?");
    values.push(no_hp);
  }
  if (userRole) {
    fields.push("role = ?");
    values.push(userRole);
  }
  if (password) {
    const hash = await bcrypt.hash(password, 10);
    fields.push("password = ?");
    values.push(hash);
  }

  if (!fields.length)
    return res.status(400).json({ message: "Tidak ada data" });

  values.push(req.params.id);
  await db.query(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);
  res.json({ message: "User berhasil diupdate" });
});

// DELETE /api/user/:id - pimpinan
router.delete("/:id", auth, role("pimpinan"), async (req, res) => {
  if (parseInt(req.params.id) === req.user.id)
    return res
      .status(400)
      .json({ message: "Tidak bisa menghapus akun sendiri" });

  await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
  res.json({ message: "User berhasil dihapus" });
});

module.exports = router;
