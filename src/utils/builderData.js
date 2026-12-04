import Papa from "papaparse";
import { numericValue } from "./tableExport.js";

export function investmentNumber(value) {
  const text = value.trim().replace(/[$£€]/g, "").replace(/%$/, "").trim();
  if (!/^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
  return numericValue(text.replace(/,/g, ""));
}

export function parseCsv(text) {
  const result = Papa.parse(text.replace(/^\ufeff/, ""), { delimiter: ",", skipEmptyLines: "greedy" });
  if (result.errors.length) throw new Error(`CSV could not be read: ${result.errors[0].message}`);
  if (!result.data.length) throw new Error("The CSV is empty.");
  return result.data;
}

export function makeTable(matrix) {
  if (!matrix.length || !matrix.some((row) => row.some((value) => String(value).trim()))) {
    throw new Error("No table data was found.");
  }
  const width = Math.max(...matrix.map((row) => row.length));
  const columns = Array.from({ length: width }, (_, index) => ({
    id: crypto.randomUUID(),
    name: String(matrix[0][index] ?? "").trim() || `Column ${index + 1}`,
  }));
  const rows = matrix.slice(1).map((cells) => ({
    id: crypto.randomUUID(),
    values: Object.fromEntries(columns.map((column, index) => [column.id, String(cells[index] ?? "")])),
  }));
  return { columns, rows };
}

// OCR words from separate blocks are grouped by their vertical position first.
export function wordsToTable(words) {
  const usable = words.filter((word) => word.text.trim() && word.bbox.x1 > word.bbox.x0 && word.bbox.y1 > word.bbox.y0);
  if (!usable.length) throw new Error("No text was found in the screenshot.");
  const heights = usable.map((word) => word.bbox.y1 - word.bbox.y0).sort((a, b) => a - b);
  const height = heights[Math.floor(heights.length / 2)];
  const lines = [];
  for (const word of usable.toSorted((a, b) => (a.bbox.y0 + a.bbox.y1) - (b.bbox.y0 + b.bbox.y1))) {
    const center = (word.bbox.y0 + word.bbox.y1) / 2;
    let line = lines.find((item) => Math.abs(item.center - center) <= height * 0.6);
    if (!line) {
      line = { center, words: [] };
      lines.push(line);
    }
    line.words.push(word);
  }
  const cellLines = lines.map((line) => {
    const cells = [];
    for (const word of line.words.toSorted((a, b) => a.bbox.x0 - b.bbox.x0)) {
      const last = cells.at(-1);
      if (last && word.bbox.x0 - last.right < height * 0.9) {
        last.text += ` ${word.text}`;
        last.right = word.bbox.x1;
      } else {
        cells.push({ x: word.bbox.x0, right: word.bbox.x1, text: word.text });
      }
    }
    return cells;
  });
  const groups = [];
  const cells = cellLines.flatMap((line, lineIndex) => line.map((cell) => ({ ...cell, lineIndex })));
  for (const cell of cells.toSorted((a, b) => a.x - b.x)) {
    const candidates = groups.filter((group) => !group.lines.has(cell.lineIndex)
      && cell.x <= group.right + height * 0.5 && cell.right >= group.left - height * 0.5);
    const group = candidates.toSorted((a, b) => Math.abs(a.left - cell.x) - Math.abs(b.left - cell.x))[0]
      ?? { left: cell.x, right: cell.right, lines: new Set(), cells: [] };
    if (!groups.includes(group)) groups.push(group);
    group.left = Math.min(group.left, cell.x);
    group.right = Math.max(group.right, cell.right);
    group.lines.add(cell.lineIndex);
    group.cells.push(cell);
  }
  groups.sort((a, b) => a.left - b.left);
  const matrix = cellLines.map(() => Array(groups.length).fill(""));
  groups.forEach((group, index) => group.cells.forEach((cell) => { matrix[cell.lineIndex][index] = cell.text; }));
  return matrix;
}
