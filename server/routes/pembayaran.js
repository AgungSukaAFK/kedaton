const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const db = require("../db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/pembayaran - marketing
router.post(
  "/",
  auth,
  role("marketing"),
  upload.single("bukti_foto"),
  async (req, res) => {
    const { pemesanan_id, jenis, jumlah, tanggal, catatan } = req.body;
    if (!pemesanan_id || !jenis || !jumlah || !tanggal)
      return res.status(400).json({ message: "Data pembayaran tidak lengkap" });

    const bukti_foto = req.file ? req.file.filename : null;
    await db.query(
      "INSERT INTO pembayaran (pemesanan_id, jenis, jumlah, tanggal, bukti_foto, catatan) VALUES (?, ?, ?, ?, ?, ?)",
      [pemesanan_id, jenis, jumlah, tanggal, bukti_foto, catatan],
    );

    if (jenis === "pelunasan") {
      const [pem] = await db.query(
        "SELECT unit_id FROM pemesanan WHERE id = ?",
        [pemesanan_id],
      );
      if (pem.length) {
        await db.query("UPDATE unit SET status = 'terjual' WHERE id = ?", [
          pem[0].unit_id,
        ]);
      }
    }
    res.json({ message: "Pembayaran berhasil dicatat" });
  },
);

// GET /api/pembayaran/:pemesanan_id - marketing, admin, customer
router.get(
  "/:pemesanan_id",
  auth,
  role("marketing", "admin", "customer"),
  async (req, res) => {
    const pemId = req.params.pemesanan_id;

    if (req.user.role === "customer") {
      const [pem] = await db.query(
        "SELECT id FROM pemesanan WHERE id = ? AND user_id = ?",
        [pemId, req.user.id],
      );
      if (!pem.length)
        return res.status(403).json({ message: "Akses ditolak" });
    }

    const [rows] = await db.query(
      "SELECT * FROM pembayaran WHERE pemesanan_id = ? ORDER BY tanggal",
      [pemId],
    );
    res.json(rows);
  },
);

module.exports = router;
