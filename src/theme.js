// Mirrors the CSS custom properties in index.css for libraries (Recharts) that need literal colours.
export const chartColors = {
  accent: "#c97a4e",
  info: "#8eaacb",
  muted: "#8f857a",
  grid: "#322a23",
  benchmark: "#4d4239",
  text: "#ece5dc",
};

export const chartTooltipStyle = {
  background: "#2a241e",
  border: "1px solid #3a3129",
  borderRadius: 4,
  boxShadow: "0 12px 30px rgba(0, 0, 0, 0.45)",
  color: chartColors.text,
};
