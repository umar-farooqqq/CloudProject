const DataTable = ({ title, description, columns, rows }) => (
  <div className="rounded-2xl border border-border bg-white/80 p-5 shadow-lift">
    <div className="mb-4">
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {description ? (
        <p className="text-sm text-ink/60">{description}</p>
      ) : null}
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-xs uppercase tracking-[0.2em] text-moss/70">
            {columns.map((column) => (
              <th key={column.key} className="pb-3 pr-4">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="py-4 text-ink/60" colSpan={columns.length}>
                No data yet.
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={row.id || row.productName}
                className="border-t border-border"
              >
                {columns.map((column) => (
                  <td key={column.key} className="py-3 pr-4 text-ink/80">
                    {column.format
                      ? column.format(row[column.key], row)
                      : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default DataTable;
