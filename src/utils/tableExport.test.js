import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildTableCsv, numericValue } from "./tableExport.js";

test("numeric values exclude blanks, non-numbers and non-finite numbers", () => {
  assert.equal(numericValue(" -1.25 "), -1.25);
  assert.equal(numericValue("2e3"), 2000);
  for (const value of ["", "  ", "2%", "0x10", "Infinity", "1e999"]) {
    assert.equal(numericValue(value), null);
  }
});

test("CSV preserves table shape and escapes spreadsheet formulas and CSV characters", () => {
  const columns = [{ id: "a", name: "Name, title" }, { id: "b", name: "=header" }];
  const rows = [
    { values: { a: 'A "quoted"\nname', b: "-1.2" } },
    { values: { a: "  =1+1", b: "@SUM(A1)" } },
    { values: {} },
  ];
  assert.equal(
    buildTableCsv(columns, rows),
    '\ufeff"Name, title","\'=header"\r\n"A ""quoted""\nname","-1.2"\r\n"\'  =1+1","\'@SUM(A1)"\r\n"",""\r\n',
  );
});
