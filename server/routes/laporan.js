const router = require("express").Router();
const PDFDocument = require("pdfkit");
const db = require("../db");
const auth = require("../middleware/auth");
const role = require("../middleware/role");

// GET /api/laporan?jenis=serah_terima&dari=...&sampai=...
router.get("/", auth, role("admin", "pimpinan"), async (req, res) => {
  const { jenis, dari, sampai } = req.query;
  if (!jenis || !dari || !sampai)
    return res
      .status(400)
      .json({ message: "Parameter jenis, dari, dan sampai wajib diisi" });

  let rows = [];
  let judulLaporan = "";

  if (jenis === "serah_terima") {
    judulLaporan = "Laporan Serah Terima Kunci";
    [rows] = await db.query(
      `
      SELECT st.id, u.nama AS nama_customer, un.blok_rumah, un.tipe,
             st.tanggal_rencana, st.tanggal_realisasi, st.status
      FROM serah_terima st
      JOIN pemesanan p ON st.pemesanan_id = p.id
      JOIN users u ON p.user_id = u.id
      JOIN unit un ON p.unit_id = un.id
      WHERE st.tanggal_rencana BETWEEN ? AND ?
      ORDER BY st.tanggal_rencana
    `,
      [dari, sampai],
    );
  } else if (jenis === "pengaduan") {
    judulLaporan = "Laporan Pengaduan Konsumen";
    [rows] = await db.query(
      `
      SELECT pg.id, u.nama AS nama_customer, un.blok_rumah,
             pg.keluhan, pg.status, pg.tanggal
      FROM pengaduan pg
      JOIN users u ON pg.user_id = u.id
      JOIN serah_terima st ON pg.serah_terima_id = st.id
      JOIN pemesanan p ON st.pemesanan_id = p.id
      JOIN unit un ON p.unit_id = un.id
      WHERE pg.tanggal BETWEEN ? AND ?
      ORDER BY pg.tanggal
    `,
      [dari, sampai],
    );
  } else {
    return res.status(400).json({ message: "Jenis laporan tidak valid" });
  }

  // Generate PDF
  const doc = new PDFDocument({ margin: 40, size: "A4" });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=laporan-${jenis}-${dari}-${sampai}.pdf`,
  );
  doc.pipe(res);

  // Header
  doc
    .fontSize(16)
    .font("Helvetica-Bold")
    .text("PT. Inti Sarana Putra Perkasa", { align: "center" });
  doc.fontSize(14).text("Perumahan Kedaton Grande", { align: "center" });
  doc.moveDown(0.5);
  doc.fontSize(13).text(judulLaporan, { align: "center" });
  doc
    .fontSize(11)
    .font("Helvetica")
    .text(`Periode: ${dari} s/d ${sampai}`, { align: "center" });
  doc.moveDown();

  // Line
  doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
  doc.moveDown(0.5);

  if (rows.length === 0) {
    doc.text("Tidak ada data pada periode ini.", { align: "center" });
  } else {
    if (jenis === "serah_terima") {
      const headers = [
        "No",
        "Konsumen",
        "Blok",
        "Tipe",
        "Tgl Rencana",
        "Tgl Realisasi",
        "Status",
      ];
      const widths = [25, 120, 45, 50, 80, 80, 75];
      drawTable(
        doc,
        headers,
        widths,
        rows.map((r, i) => [
          i + 1,
          r.nama_customer,
          r.blok_rumah,
          r.tipe,
          r.tanggal_rencana
            ? new Date(r.tanggal_rencana).toLocaleDateString("id-ID")
            : "-",
          r.tanggal_realisasi
            ? new Date(r.tanggal_realisasi).toLocaleDateString("id-ID")
            : "-",
          r.status,
        ]),
      );
    } else {
      const headers = [
        "No",
        "Konsumen",
        "Blok",
        "Keluhan",
        "Status",
        "Tanggal",
      ];
      const widths = [25, 110, 45, 190, 85, 80];
      drawTable(
        doc,
        headers,
        widths,
        rows.map((r, i) => [
          i + 1,
          r.nama_customer,
          r.blok_rumah,
          r.keluhan.length > 40
            ? r.keluhan.substring(0, 40) + "..."
            : r.keluhan,
          r.status,
          new Date(r.tanggal).toLocaleDateString("id-ID"),
        ]),
      );
    }
  }

  // Footer
  doc.moveDown();
  doc
    .fontSize(10)
    .text(`Dicetak: ${new Date().toLocaleDateString("id-ID")}`, {
      align: "right",
    });

  doc.end();
});

function drawTable(doc, headers, widths, data) {
  const startX = 40;
  let y = doc.y;

  // Header row
  doc.font("Helvetica-Bold").fontSize(9);
  let x = startX;
  headers.forEach((h, i) => {
    doc.rect(x, y, widths[i], 18).stroke();
    doc.text(h, x + 3, y + 4, { width: widths[i] - 6 });
    x += widths[i];
  });
  y += 18;

  // Data rows
  doc.font("Helvetica").fontSize(8);
  data.forEach((row) => {
    if (y > 750) {
      doc.addPage();
      y = 40;
    }
    x = startX;
    row.forEach((cell, i) => {
      doc.rect(x, y, widths[i], 18).stroke();
      doc.text(String(cell ?? "-"), x + 3, y + 4, { width: widths[i] - 6 });
      x += widths[i];
    });
    y += 18;
  });
  doc.y = y + 5;
}

module.exports = router;
