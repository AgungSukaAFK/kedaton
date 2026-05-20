export function MetricCard({ icon: Icon, label, value, hint, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    violet: "bg-violet-50 text-violet-600",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-800">{value ?? 0}</p>
          {hint ? <p className="mt-1 text-xs text-gray-500">{hint}</p> : null}
        </div>
        {Icon ? (
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tones[tone] || tones.blue}`}
          >
            <Icon size={22} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm ${className}`.trim()}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-800">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function MiniBarChart({
  items,
  color = "bg-blue-600",
  emptyText = "Belum ada data",
}) {
  const values = items.map((item) => Number(item.value) || 0);
  const max = Math.max(...values, 0);

  if (!items.length || max === 0) {
    return <p className="text-sm text-gray-400">{emptyText}</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const width = max
          ? `${Math.max((Number(item.value) / max) * 100, 8)}%`
          : "0%";
        return (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-sm text-gray-600">
              <span>{item.label}</span>
              <span className="font-semibold text-gray-800">{item.value}</span>
            </div>
            <div className="h-2.5 rounded-full bg-gray-100">
              <div
                className={`h-2.5 rounded-full ${color}`}
                style={{ width }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function QuickTable({ columns, rows, emptyText = "Belum ada data" }) {
  if (!rows.length) {
    return <p className="text-sm text-gray-400">{emptyText}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-left text-gray-500">
            {columns.map((column) => (
              <th
                key={column.label}
                className="px-0 py-3 pr-4 font-medium last:pr-0"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={row.id || index}
              className="border-b border-gray-100 last:border-0"
            >
              {columns.map((column) => (
                <td
                  key={column.label}
                  className="px-0 py-3 pr-4 align-top text-gray-700 last:pr-0"
                >
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
