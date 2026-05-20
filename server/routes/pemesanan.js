const router = require("express").Router();
const db = require("../db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// POST /api/pemesanan - customer
router.post("/", auth, role("customer"), async (req, res) => {
  const { unit_id, nama_ktp, no_ktp, alamat_ktp } = req.body;
  if (!unit_id) return res.status(400).json({ message: "Unit wajib dipilih" });

  const [unit] = await db.query(
    "SELECT id, status FROM unit WHERE id = ? AND status = 'tersedia'",
    [unit_id],
  );
  if (!unit.length)
    return res.status(400).json({ message: "Unit tidak tersedia" });

  const [result] = await db.query(
    "INSERT INTO pemesanan (user_id, unit_id, tanggal_pesan, nama_ktp, no_ktp, alamat_ktp) VALUES (?, ?, CURDATE(), ?, ?, ?)",
    [req.user.id, unit_id, nama_ktp, no_ktp, alamat_ktp],
  );
  await db.query("UPDATE unit SET status = 'dipesan' WHERE id = ?", [unit_id]);
  res.json({
    message: "Pemesanan berhasil diajukan",
    data: { id: result.insertId },
  });
});

// GET /api/pemesanan - marketing, admin
router.get(
  "/",
  auth,
  role("marketing", "admin", "pimpinan"),
  async (req, res) => {
    const [rows] = await db.query(`
    SELECT p.*, u.nama AS nama_customer, u.email, un.blok_rumah, un.tipe, un.harga
    FROM pemesanan p
    JOIN users u ON p.user_id = u.id
    JOIN unit un ON p.unit_id = un.id
    ORDER BY p.id DESC
  `);
    res.json(rows);
  },
);

// GET /api/pemesanan/milik-saya - customer
router.get("/milik-saya", auth, role("customer"), async (req, res) => {
  const [rows] = await db.query(
    `
    SELECT p.*, un.blok_rumah, un.tipe, un.harga, un.luas_tanah, un.luas_bangunan, un.foto, un.deskripsi
    FROM pemesanan p
    JOIN unit un ON p.unit_id = un.id
    WHERE p.user_id = ?
    ORDER BY p.id DESC
  `,
    [req.user.id],
  );
  res.json(rows);
});

// PATCH /api/pemesanan/:id/status - marketing
router.patch("/:id/status", auth, role("marketing"), async (req, res) => {
  const { status } = req.body;
  if (!["dikonfirmasi", "ditolak"].includes(status))
    return res.status(400).json({ message: "Status tidak valid" });

  const [pem] = await db.query("SELECT * FROM pemesanan WHERE id = ?", [
    req.params.id,
  ]);
  if (!pem.length)
    return res.status(404).json({ message: "Pemesanan tidak ditemukan" });

  await db.query("UPDATE pemesanan SET status = ? WHERE id = ?", [
    status,
    req.params.id,
  ]);

  if (status === "ditolak") {
    await db.query("UPDATE unit SET status = 'tersedia' WHERE id = ?", [
      pem[0].unit_id,
    ]);
  }
  res.json({ message: "Status pemesanan diupdate" });
});

module.exports = router;
