const MAP = {
  tersedia: "bg-green-100 text-green-800",
  terjual: "bg-gray-100 text-gray-800",
  dipesan: "bg-yellow-100 text-yellow-800",
  menunggu: "bg-yellow-100 text-yellow-800",
  dikonfirmasi: "bg-green-100 text-green-800",
  ditolak: "bg-red-100 text-red-800",
  pending: "bg-yellow-100 text-yellow-800",
  sedang_dikerjakan: "bg-blue-100 text-blue-800",
  selesai: "bg-green-100 text-green-800",
  draft: "bg-gray-100 text-gray-800",
  terkonfirmasi: "bg-blue-100 text-blue-800",
  dijadwalkan: "bg-blue-100 text-blue-800",
  batal: "bg-red-100 text-red-800",
};

export default function Badge({ status }) {
  const cls = MAP[status] || "bg-gray-100 text-gray-800";
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${cls}`}>
      {status?.replace(/_/g, " ")}
    </span>
  );
}
