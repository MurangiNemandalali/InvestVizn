export function numericValue(value) {
  const text = value.trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

function csvCell(value) {
  let text = String(value);
  if (numericValue(text) === null && /^[\s]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildTableCsv(columns, rows) {
  const lines = [
    columns.map((column) => column.name),
    ...rows.map((row) => columns.map((column) => row.values[column.id] ?? "")),
  ];
  return `\ufeff${lines.map((line) => line.map(csvCell).join(",")).join("\r\n")}\r\n`;
}

export function downloadTableCsv(columns, rows) {
  const blob = new Blob([buildTableCsv(columns, rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: "investvizn-table.csv" });
  link.click();
  URL.revokeObjectURL(url);
}
