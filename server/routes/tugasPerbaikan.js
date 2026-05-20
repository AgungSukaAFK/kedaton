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

// POST /api/tugas-perbaikan - admin
router.post("/", auth, role("admin"), async (req, res) => {
  const { pengaduan_id, lapangan_id, catatan } = req.body;
  if (!pengaduan_id || !lapangan_id)
    return res.status(400).json({ message: "Data tidak lengkap" });

  const [lap] = await db.query(
    "SELECT id FROM users WHERE id = ? AND role = 'lapangan'",
    [lapangan_id],
  );
  if (!lap.length)
    return res.status(400).json({ message: "User lapangan tidak valid" });

  await db.query(
    "INSERT INTO tugas_perbaikan (pengaduan_id, lapangan_id, catatan, tanggal_assign) VALUES (?, ?, ?, CURDATE())",
    [pengaduan_id, lapangan_id, catatan],
  );
  await db.query(
    "UPDATE pengaduan SET status = 'sedang_dikerjakan' WHERE id = ?",
    [pengaduan_id],
  );
  res.json({ message: "Tugas perbaikan berhasil dibuat" });
});

// GET /api/tugas-perbaikan - admin, pimpinan
router.get("/", auth, role("admin", "pimpinan"), async (req, res) => {
  const [rows] = await db.query(`
    SELECT tp.*, pg.keluhan, pg.status AS status_pengaduan,
           u.nama AS nama_lapangan, uc.nama AS nama_customer, un.blok_rumah
    FROM tugas_perbaikan tp
    JOIN pengaduan pg ON tp.pengaduan_id = pg.id
    JOIN users u ON tp.lapangan_id = u.id
    JOIN users uc ON pg.user_id = uc.id
    JOIN serah_terima st ON pg.serah_terima_id = st.id
    JOIN pemesanan p ON st.pemesanan_id = p.id
    JOIN unit un ON p.unit_id = un.id
    ORDER BY tp.id DESC
  `);
  res.json(rows);
});

// GET /api/tugas-perbaikan/milik-saya - lapangan
router.get("/milik-saya", auth, role("lapangan"), async (req, res) => {
  const [rows] = await db.query(
    `
    SELECT tp.*, pg.keluhan, pg.foto1, pg.foto2, pg.foto3,
           uc.nama AS nama_customer, un.blok_rumah
    FROM tugas_perbaikan tp
    JOIN pengaduan pg ON tp.pengaduan_id = pg.id
    JOIN users uc ON pg.user_id = uc.id
    JOIN serah_terima st ON pg.serah_terima_id = st.id
    JOIN pemesanan p ON st.pemesanan_id = p.id
    JOIN unit un ON p.unit_id = un.id
    WHERE tp.lapangan_id = ?
    ORDER BY tp.id DESC
  `,
    [req.user.id],
  );
  res.json(rows);
});

// PATCH /api/tugas-perbaikan/:id/status - lapangan
router.patch(
  "/:id/status",
  auth,
  role("lapangan"),
  upload.single("bukti_foto"),
  async (req, res) => {
    const { status } = req.body;
    if (!["sedang_dikerjakan", "selesai"].includes(status))
      return res.status(400).json({ message: "Status tidak valid" });

    if (status === "selesai" && !req.file)
      return res
        .status(400)
        .json({ message: "Bukti foto wajib diupload saat selesai" });

    const bukti_foto = req.file ? req.file.filename : undefined;
    const fields = ["status = ?"];
    const values = [status];

    if (status === "selesai") fields.push("tanggal_selesai = CURDATE()");
    if (bukti_foto) {
      fields.push("bukti_foto = ?");
      values.push(bukti_foto);
    }

    values.push(req.params.id);
    await db.query(
      `UPDATE tugas_perbaikan SET ${fields.join(", ")} WHERE id = ?`,
      values,
    );

    if (status === "selesai") {
      const [tp] = await db.query(
        "SELECT pengaduan_id FROM tugas_perbaikan WHERE id = ?",
        [req.params.id],
      );
      if (tp.length) {
        await db.query("UPDATE pengaduan SET status = 'selesai' WHERE id = ?", [
          tp[0].pengaduan_id,
        ]);
      }
    }
    res.json({ message: "Status tugas diupdate" });
  },
);

module.exports = router;
