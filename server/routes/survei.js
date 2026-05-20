const router = require("express").Router();
const db = require("../db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// POST /api/survei - marketing
router.post("/", auth, role("marketing"), async (req, res) => {
  const { pemesanan_id, tanggal, catatan } = req.body;
  if (!pemesanan_id || !tanggal)
    return res.status(400).json({ message: "Data survei tidak lengkap" });

  await db.query(
    "INSERT INTO jadwal_survei (pemesanan_id, tanggal, catatan) VALUES (?, ?, ?)",
    [pemesanan_id, tanggal, catatan],
  );
  res.json({ message: "Jadwal survei berhasil dibuat" });
});

// GET /api/survei - marketing, lapangan, admin
router.get(
  "/",
  auth,
  role("marketing", "lapangan", "admin", "pimpinan"),
  async (req, res) => {
    const [rows] = await db.query(`
    SELECT js.*, p.tanggal_pesan, u.nama AS nama_customer, un.blok_rumah
    FROM jadwal_survei js
    JOIN pemesanan p ON js.pemesanan_id = p.id
    JOIN users u ON p.user_id = u.id
    JOIN unit un ON p.unit_id = un.id
    ORDER BY js.tanggal DESC
  `);
    res.json(rows);
  },
);

// PATCH /api/survei/:id/status - marketing, lapangan
router.patch(
  "/:id/status",
  auth,
  role("marketing", "lapangan"),
  async (req, res) => {
    const { status } = req.body;
    if (!["selesai", "batal"].includes(status))
      return res.status(400).json({ message: "Status tidak valid" });

    await db.query("UPDATE jadwal_survei SET status = ? WHERE id = ?", [
      status,
      req.params.id,
    ]);
    res.json({ message: "Status survei diupdate" });
  },
);

module.exports = router;
