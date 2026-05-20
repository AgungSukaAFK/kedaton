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

// POST /api/pengaduan - customer
router.post(
  "/",
  auth,
  role("customer"),
  upload.array("foto", 3),
  async (req, res) => {
    const { serah_terima_id, keluhan } = req.body;
    if (!serah_terima_id || !keluhan)
      return res.status(400).json({ message: "Data tidak lengkap" });

    // Validasi kepemilikan
    const [st] = await db.query(
      `
    SELECT st.tanggal_realisasi FROM serah_terima st
    JOIN pemesanan p ON st.pemesanan_id = p.id
    WHERE st.id = ? AND p.user_id = ? AND st.status = 'selesai'
  `,
      [serah_terima_id, req.user.id],
    );

    if (!st.length)
      return res
        .status(403)
        .json({ message: "Serah terima tidak ditemukan atau belum selesai" });

    // Validasi 14 hari
    const [diff] = await db.query("SELECT DATEDIFF(CURDATE(), ?) AS hari", [
      st[0].tanggal_realisasi,
    ]);
    if (diff[0].hari < 14)
      return res
        .status(400)
        .json({
          message: `Pengaduan hanya bisa diajukan 14 hari setelah serah terima. Sisa ${14 - diff[0].hari} hari lagi.`,
        });

    const fotos = req.files || [];
    const foto1 = fotos[0] ? fotos[0].filename : null;
    const foto2 = fotos[1] ? fotos[1].filename : null;
    const foto3 = fotos[2] ? fotos[2].filename : null;

    await db.query(
      "INSERT INTO pengaduan (user_id, serah_terima_id, keluhan, foto1, foto2, foto3, tanggal) VALUES (?, ?, ?, ?, ?, ?, CURDATE())",
      [req.user.id, serah_terima_id, keluhan, foto1, foto2, foto3],
    );
    res.json({ message: "Pengaduan berhasil diajukan" });
  },
);

// GET /api/pengaduan - admin, pimpinan
router.get("/", auth, role("admin", "pimpinan"), async (req, res) => {
  const [rows] = await db.query(`
    SELECT pg.*, u.nama AS nama_customer, un.blok_rumah
    FROM pengaduan pg
    JOIN users u ON pg.user_id = u.id
    JOIN serah_terima st ON pg.serah_terima_id = st.id
    JOIN pemesanan p ON st.pemesanan_id = p.id
    JOIN unit un ON p.unit_id = un.id
    ORDER BY pg.id DESC
  `);
  res.json(rows);
});

// GET /api/pengaduan/milik-saya - customer
router.get("/milik-saya", auth, role("customer"), async (req, res) => {
  const [rows] = await db.query(
    `
    SELECT pg.*, un.blok_rumah
    FROM pengaduan pg
    JOIN serah_terima st ON pg.serah_terima_id = st.id
    JOIN pemesanan p ON st.pemesanan_id = p.id
    JOIN unit un ON p.unit_id = un.id
    WHERE pg.user_id = ?
    ORDER BY pg.id DESC
  `,
    [req.user.id],
  );
  res.json(rows);
});

module.exports = router;
