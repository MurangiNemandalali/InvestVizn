import { useState } from "react";
import InvestmentChart from "../components/InvestmentChart";
import { PageHeader, Panel } from "../components/ui";
import { builderTemplates } from "../data/builderTemplates";
import { makeTable, parseCsv } from "../utils/builderData";
import { downloadTableCsv } from "../utils/tableExport";
import styles from "./BuilderPage.module.css";

const initialTable = makeTable(builderTemplates.performance.matrix);
const headerColors = { default: "", copper: "#563324", blue: "#263f59", green: "#2c4935", purple: "#49344e" };

function BuilderPage() {
  const [columns, setColumns] = useState(initialTable.columns);
  const [rows, setRows] = useState(initialTable.rows);
  const [xColumn, setXColumn] = useState(initialTable.columns[0].id);
  const [labelColumn, setLabelColumn] = useState(initialTable.columns[0].id);
  const [series, setSeries] = useState(initialTable.columns.slice(1).map((column) => column.id));
  const [chartType, setChartType] = useState("line");
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");

  function updateCell(rowId, columnId, value) {
    setRows((current) => current.map((row) => row.id === rowId
      ? { ...row, values: { ...row.values, [columnId]: value } }
      : row));
  }

  function addColumn() {
    const id = crypto.randomUUID();
    setColumns((current) => [...current, { id, name: `Column ${current.length + 1}` }]);
  }

  function removeColumn(id) {
    const remaining = columns.filter((column) => column.id !== id);
    setColumns(remaining);
    setRows((current) => current.map((row) => {
      const values = { ...row.values };
      delete values[id];
      return { ...row, values };
    }));
    if (xColumn === id) setXColumn(remaining[0].id);
    if (labelColumn === id) setLabelColumn(remaining[0].id);
    setSeries((current) => current.filter((value) => value !== id));
  }

  function applyPending() {
    try {
      const table = makeTable(pending.matrix);
      setColumns(table.columns);
      setRows(table.rows);
      setChartType(pending.chartType ?? "line");
      setXColumn(table.columns[pending.chartType === "scatter" ? 1 : 0]?.id ?? table.columns[0].id);
      setLabelColumn(table.columns[0].id);
      setSeries(table.columns.slice(pending.chartType === "scatter" ? 2 : 1).map((column) => column.id));
      setPending(null);
      setError("");
    } catch (issue) {
      setError(issue.message);
    }
  }

  async function importFile(event, type) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setPending(null);
    setBusy(true);
    setProgress(type === "image" ? "Preparing local OCR..." : "Reading CSV...");
    try {
      let matrix;
      if (type === "image") {
        if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
        const { readScreenshot } = await import("../utils/screenshotTable");
        matrix = await readScreenshot(file, setProgress);
      } else {
        matrix = parseCsv(await file.text());
      }
      if (!matrix.length) throw new Error("No table data was found.");
      setPending({ matrix, source: type === "image" ? "Screenshot" : "CSV" });
    } catch (issue) {
      setError(`Import failed: ${issue.message || String(issue)}`);
    } finally {
      setProgress("");
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Chart & Table Builder" subtitle="Turn investment data into a chart and an exportable table, all in one place." />
      <div className={styles.intro}>
        <div>
          <span className={styles.eyebrow}>Your workspace</span>
          <h2>Start with the data.</h2>
          <p>Enter your own figures or start with an illustrative investment template.</p>
        </div>
        <div className={styles.note}><strong>Work in progress</strong><span>Edits are temporary. Export your table before leaving or reloading this page.</span></div>
      </div>

      <Panel title="Start or import">
        <div className={styles.importActions}>
          <label>Investment template
            <select disabled={busy} value="" onChange={(event) => {
              const template = builderTemplates[event.target.value];
              if (template) {
                setError("");
                setPending({ matrix: template.matrix, chartType: template.chartType, source: template.label });
              }
            }}>
              <option value="">Choose a template</option>
              {Object.entries(builderTemplates).map(([key, template]) => <option key={key} value={key}>{template.label}</option>)}
            </select>
          </label>
          <label className={styles.uploadButton}>Import CSV
            <input type="file" accept=".csv,text/csv" disabled={busy} onChange={(event) => importFile(event, "csv")} />
          </label>
          <label className={styles.uploadButton}>Upload table screenshot
            <input type="file" accept="image/png,image/jpeg,image/webp,image/bmp" disabled={busy} onChange={(event) => importFile(event, "image")} />
          </label>
        </div>
        <p className={styles.helper}>Screenshots are processed locally in your browser using English OCR. Crop to a clear, aligned table for best results; always check the extracted values. The first row becomes column headings.</p>
        {progress && <p className={styles.status} role="status">{progress}</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        {pending && <div className={styles.preview}>
          <h3>Review {pending.source}</h3>
          <p className={styles.helper}>Replacing the table removes your current edits. Review the first rows below; you can correct all cells after importing.</p>
          <div className={styles.tableWrap}><table className={styles.previewTable}><tbody>
            {pending.matrix.slice(0, 6).map((row, index) => <tr key={index}>
              {row.slice(0, 10).map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
            </tr>)}
          </tbody></table></div>
          {(pending.matrix.length > 6 || pending.matrix.some((row) => row.length > 10)) && <p className={styles.helper}>Preview is limited to 6 rows and 10 columns; all detected data will be imported.</p>}
          <div className={styles.tableActions}>
            <button type="button" className={styles.primaryButton} onClick={applyPending}>Replace table</button>
            <button type="button" className={styles.secondaryButton} onClick={() => setPending(null)}>Cancel</button>
          </div>
        </div>}
      </Panel>

      <Panel title="Data table" className={styles.chartPanel} action={
        <button type="button" className={styles.primaryButton} onClick={() => downloadTableCsv(columns, rows)}>Export CSV</button>
      }>
        <p className={styles.helper}>Edit cells and column names directly. CSV opens in Excel but does not retain heading colours.</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr>
              <th scope="col" className={styles.rowNumber}>#</th>
              {columns.map((column, index) => <th scope="col" key={column.id} style={{ backgroundColor: headerColors[column.color] || undefined }}>
                <div className={styles.columnHeading}>
                  <input aria-label={`Column ${index + 1} name`} value={column.name} onChange={(event) => setColumns((current) => current.map((item) =>
                    item.id === column.id ? { ...item, name: event.target.value } : item))} />
                  <select className={styles.colorSelect} aria-label={`Heading colour for ${column.name || `column ${index + 1}`}`} value={column.color || "default"} onChange={(event) => setColumns((current) => current.map((item) =>
                    item.id === column.id ? { ...item, color: event.target.value } : item))}>
                    {Object.keys(headerColors).map((color) => <option key={color} value={color}>{color[0].toUpperCase() + color.slice(1)}</option>)}
                  </select>
                  <button type="button" className={styles.removeButton} aria-label={`Remove column ${column.name || index + 1}`} title="Remove column" disabled={columns.length <= 1} onClick={() => removeColumn(column.id)}>×</button>
                </div>
              </th>)}
              <th scope="col"><span className={styles.srOnly}>Remove row</span></th>
            </tr></thead>
            <tbody>{rows.map((row, rowIndex) => <tr key={row.id}>
              <th scope="row" className={styles.rowNumber}>{rowIndex + 1}</th>
              {columns.map((column, columnIndex) => <td key={column.id}>
                <input aria-label={`Row ${rowIndex + 1}, ${column.name || `column ${columnIndex + 1}`}`} value={row.values[column.id] ?? ""} onChange={(event) => updateCell(row.id, column.id, event.target.value)} />
              </td>)}
              <td><button type="button" className={styles.removeButton} aria-label={`Remove row ${rowIndex + 1}`} title="Remove row" onClick={() => setRows((current) => current.filter((item) => item.id !== row.id))}>×</button></td>
            </tr>)}</tbody>
          </table>
        </div>
        {rows.length === 0 && <p className={styles.empty}>Add a row to start entering data.</p>}
        <div className={styles.tableActions}>
          <button type="button" className={styles.secondaryButton} onClick={() => setRows((current) => [...current, { id: crypto.randomUUID(), values: {} }])}>+ Add row</button>
          <button type="button" className={styles.secondaryButton} onClick={addColumn}>+ Add column</button>
          <span>{rows.length} {rows.length === 1 ? "row" : "rows"} · {columns.length} {columns.length === 1 ? "column" : "columns"}</span>
        </div>
      </Panel>
      <InvestmentChart columns={columns} rows={rows} chartType={chartType} setChartType={setChartType} xColumn={xColumn} setXColumn={setXColumn} labelColumn={labelColumn} setLabelColumn={setLabelColumn} series={series} setSeries={setSeries} />
    </>
  );
}

export default BuilderPage;
