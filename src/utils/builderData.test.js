import { strict as assert } from "node:assert";
import { test } from "node:test";
import { investmentNumber, makeTable, parseCsv, wordsToTable } from "./builderData.js";

test("investment numbers accept currency, grouped numbers and percentages without interpreting blanks as zero", () => {
  for (const [input, expected] of [["$1,234.50", 1234.5], ["-2.5%", -2.5], ["€0", 0], ["1e2", 100]]) {
    assert.equal(investmentNumber(input), expected);
  }
  for (const input of ["", "12,34", "5%foo", "Infinity", "1e999"]) assert.equal(investmentNumber(input), null);
});

test("CSV import handles quoted fields, embedded lines and rejects malformed quotes", () => {
  const matrix = parseCsv('Name,Return\r\n"Asset, A","5%"\r\n"Two\nlines",3\r\n');
  assert.deepEqual(matrix, [["Name", "Return"], ["Asset, A", "5%"], ["Two\nlines", "3"]]);
  const table = makeTable(matrix);
  assert.equal(table.columns[1].name, "Return");
  assert.equal(table.rows[1].values[table.columns[0].id], "Two\nlines");
  assert.throws(() => parseCsv('Name,Return\n"unfinished'), /CSV could not be read/);
  assert.deepEqual(parseCsv("Name\nEquity\n"), [["Name"], ["Equity"]]);
});

test("OCR word positions produce rows and preserve missing cells", () => {
  const word = (text, x, y, width = 30) => ({ text, bbox: { x0: x, y0: y, x1: x + width, y1: y + 10 } });
  const matrix = wordsToTable([
    word("Asset", 10, 10), word("Return", 150, 10),
    word("Global", 10, 30), word("Equity", 45, 30), word("5%", 155, 30),
    word("Cash", 10, 50),
  ]);
  assert.deepEqual(matrix, [["Asset", "Return"], ["Global Equity", "5%"], ["Cash", ""]]);
  assert.deepEqual(wordsToTable([
    word("Asset", 10, 10), word("Return", 150, 10, 55),
    word("Equity", 10, 30), word("5%", 190, 30, 15),
  ]), [["Asset", "Return"], ["Equity", "5%"]]);
  assert.throws(() => wordsToTable([]), /No text/);
});
