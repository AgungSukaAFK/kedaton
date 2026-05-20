const router = require("express").Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { nama, email, password, no_hp } = req.body;
  if (!nama || !email || !password)
    return res
      .status(400)
      .json({ message: "Nama, email, dan password wajib diisi" });

  const [existing] = await db.query("SELECT id FROM users WHERE email = ?", [
    email,
  ]);
  if (existing.length)
    return res.status(400).json({ message: "Email sudah terdaftar" });

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    "INSERT INTO users (nama, email, password, no_hp, role) VALUES (?, ?, ?, ?, ?)",
    [nama, email, hash, no_hp || null, "customer"],
  );
  res.json({ message: "Registrasi berhasil" });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email dan password wajib diisi" });

  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  if (!rows.length)
    return res
      .status(401)
      .json({ message: "Email atau password tidak sesuai" });

  const user = rows[0];
  const match = await bcrypt.compare(password, user.password);
  if (!match)
    return res
      .status(401)
      .json({ message: "Email atau password tidak sesuai" });

  const token = jwt.sign(
    { id: user.id, nama: user.nama, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "8h" },
  );
  res.json({
    token,
    user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
  });
});

module.exports = router;
