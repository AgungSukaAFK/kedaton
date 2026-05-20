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

// POST /api/serah-terima - admin, marketing
router.post("/", auth, role("admin", "marketing"), async (req, res) => {
  const { pemesanan_id, tanggal_rencana, catatan } = req.body;
  if (!pemesanan_id || !tanggal_rencana)
    return res.status(400).json({ message: "Data tidak lengkap" });

  const [pem] = await db.query(
    "SELECT id FROM pemesanan WHERE id = ? AND status = 'dikonfirmasi'",
    [pemesanan_id],
  );
  if (!pem.length)
    return res.status(400).json({ message: "Pemesanan belum dikonfirmasi" });

  await db.query(
    "INSERT INTO serah_terima (pemesanan_id, tanggal_rencana, catatan) VALUES (?, ?, ?)",
    [pemesanan_id, tanggal_rencana, catatan],
  );
  res.json({ message: "Serah terima berhasil dibuat" });
});

// GET /api/serah-terima - admin, marketing, pimpinan
router.get(
  "/",
  auth,
  role("admin", "marketing", "pimpinan"),
  async (req, res) => {
    const [rows] = await db.query(`
    SELECT st.*, u.nama AS nama_customer, un.blok_rumah, un.tipe
    FROM serah_terima st
    JOIN pemesanan p ON st.pemesanan_id = p.id
    JOIN users u ON p.user_id = u.id
    JOIN unit un ON p.unit_id = un.id
    ORDER BY st.id DESC
  `);
    res.json(rows);
  },
);

// GET /api/serah-terima/milik-saya - customer
router.get("/milik-saya", auth, role("customer"), async (req, res) => {
  const [rows] = await db.query(
    `
    SELECT st.*, un.blok_rumah, un.tipe
    FROM serah_terima st
    JOIN pemesanan p ON st.pemesanan_id = p.id
    JOIN unit un ON p.unit_id = un.id
    WHERE p.user_id = ?
    ORDER BY st.id DESC
  `,
    [req.user.id],
  );
  res.json(rows);
});

// PATCH /api/serah-terima/:id/status - admin
router.patch(
  "/:id/status",
  auth,
  role("admin"),
  upload.single("foto_dokumentasi"),
  async (req, res) => {
    const { status } = req.body;
    if (!["terkonfirmasi", "selesai"].includes(status))
      return res.status(400).json({ message: "Status tidak valid" });

    const foto = req.file ? req.file.filename : undefined;
    const fields = ["status = ?"];
    const values = [status];

    if (status === "selesai") {
      fields.push("tanggal_realisasi = CURDATE()");
    }
    if (foto) {
      fields.push("foto_dokumentasi = ?");
      values.push(foto);
    }

    values.push(req.params.id);
    await db.query(
      `UPDATE serah_terima SET ${fields.join(", ")} WHERE id = ?`,
      values,
    );
    res.json({ message: "Status serah terima diupdate" });
  },
);

module.exports = router;
