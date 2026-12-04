import { useRef, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from "recharts";
import { Panel } from "./ui";
import { chartColors, chartTooltipStyle } from "../theme";
import { investmentNumber } from "../utils/builderData";
import styles from "../pages/BuilderPage.module.css";

const colors = ["#c97a4e", "#8eaacb", "#94c18e", "#d9b66f", "#c597b5", "#75b5ae", "#e07d6c", "#b1a3da"];
const types = { line: "Performance line", area: "Performance area", bar: "Return comparison bar", pie: "Allocation pie", donut: "Allocation donut", scatter: "Risk vs return scatter" };

function downloadChart(container, legend, title, description) {
  const svg = container.querySelector("svg");
  if (!svg) throw new Error("The chart is not ready to download.");
  const copy = svg.cloneNode(true);
  const width = svg.clientWidth;
  const height = svg.clientHeight;
  if (!width || !height) throw new Error("The chart has no visible size.");
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", width);
  copy.setAttribute("height", height);
  copy.setAttribute("font-family", "Arial, sans-serif");
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml;charset=utf-8" }));
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const legendRows = Math.ceil(legend.length / 2);
        canvas.width = width * 2;
        const top = 58;
        canvas.height = (top + height + legendRows * 26 + 20) * 2;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not create an image canvas.");
        context.scale(2, 2);
        context.fillStyle = "#211c17";
        context.fillRect(0, 0, canvas.width / 2, canvas.height / 2);
        context.fillStyle = chartColors.text;
        context.font = "bold 16px Arial";
        context.fillText(title, 20, 24, width - 40);
        context.fillStyle = chartColors.muted;
        context.font = "12px Arial";
        context.fillText(description, 20, 44, width - 40);
        context.drawImage(image, 0, top, width, height);
        context.font = "12px Arial";
        legend.forEach((item, index) => {
          const x = 20 + (index % 2) * (width / 2);
          const y = top + height + 18 + Math.floor(index / 2) * 26;
          context.fillStyle = item.color;
          context.fillRect(x, y - 9, 10, 10);
          context.fillStyle = chartColors.text;
          context.fillText(item.name, x + 16, y, width / 2 - 30);
        });
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (!blob) {
            reject(new Error("Could not create the PNG image."));
            return;
          }
          try {
            const imageUrl = URL.createObjectURL(blob);
            const link = Object.assign(document.createElement("a"), { href: imageUrl, download: "investvizn-chart.png" });
            link.click();
            setTimeout(() => URL.revokeObjectURL(imageUrl), 1000);
            resolve();
          } catch (error) {
            reject(error);
          }
        }, "image/png");
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not render the chart image."));
    };
    image.src = url;
  });
}

function InvestmentChart({ columns, rows, chartType, setChartType, xColumn, setXColumn, labelColumn, setLabelColumn, series, setSeries }) {
  const chartRef = useRef(null);
  const [exportError, setExportError] = useState("");
  const singleSeries = ["pie", "donut", "scatter"].includes(chartType);
  const selected = singleSeries ? series.slice(0, 1) : series;
  const getName = (id) => {
    const index = columns.findIndex((column) => column.id === id);
    return columns[index]?.name || `Column ${index + 1}`;
  };
  const data = rows.map((row) => ({
    label: row.values[chartType === "scatter" ? labelColumn : xColumn] ?? "",
    x: investmentNumber(row.values[xColumn] ?? ""),
    ...Object.fromEntries(selected.map((id) => [id, investmentNumber(row.values[id] ?? "")])),
  }));
  const pieData = data.filter((row) => row[selected[0]] > 0);
  const scatterData = data.filter((row) => row.x !== null && row[selected[0]] !== null);
  const hasData = selected.length > 0 && (["pie", "donut"].includes(chartType)
    ? pieData.length > 0
    : chartType === "scatter" ? scatterData.length > 0 : data.some((row) => selected.some((id) => row[id] !== null)));
  const legend = ["pie", "donut"].includes(chartType)
    ? pieData.map((row, index) => ({ name: row.label || `Row ${index + 1}`, color: colors[index % colors.length] }))
    : selected.map((id, index) => ({ name: getName(id), color: colors[index % colors.length] }));
  const description = chartType === "scatter"
    ? `Horizontal: ${getName(xColumn)} | Vertical: ${selected.length ? getName(selected[0]) : ""}`
    : ["pie", "donut"].includes(chartType)
      ? `Labels: ${getName(xColumn)} | Values: ${selected.length ? getName(selected[0]) : ""}`
      : `Horizontal: ${getName(xColumn)} | Values: ${selected.map(getName).join(", ")}`;
  const axis = <>
    <CartesianGrid stroke={chartColors.grid} vertical={false} />
    <XAxis dataKey="label" stroke={chartColors.muted} tickLine={false} />
    <YAxis stroke={chartColors.muted} tickLine={false} width={55} />
    <Tooltip contentStyle={chartTooltipStyle} />
  </>;

  function toggleSeries(id) {
    setSeries((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  async function saveChart() {
    setExportError("");
    try {
      await downloadChart(chartRef.current, legend, types[chartType], description);
    } catch (error) {
      setExportError(`Chart download failed: ${error.message}`);
    }
  }

  return (
    <Panel title="Chart preview" className={styles.chartPanel} action={
      <button type="button" className={styles.secondaryButton} disabled={!hasData} onClick={saveChart}>Download PNG</button>
    }>
      <div className={styles.controls}>
        <label>Chart type
          <select value={chartType} onChange={(event) => setChartType(event.target.value)}>
            {Object.entries(types).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>{chartType === "scatter" ? "Horizontal values (risk)" : "Labels / horizontal axis"}
          <select value={xColumn} onChange={(event) => setXColumn(event.target.value)}>
            {columns.map((column, index) => <option key={column.id} value={column.id}>{column.name || `Column ${index + 1}`}</option>)}
          </select>
        </label>
        {chartType === "scatter" && <label>Investment labels
          <select value={labelColumn} onChange={(event) => setLabelColumn(event.target.value)}>
            {columns.map((column, index) => <option key={column.id} value={column.id}>{column.name || `Column ${index + 1}`}</option>)}
          </select>
        </label>}
        {singleSeries && <label>{chartType === "scatter" ? "Vertical values (return)" : "Allocation values"}
          <select value={selected[0] ?? ""} onChange={(event) => setSeries([event.target.value])}>
            <option value="">Select a column</option>
            {columns.map((column, index) => <option key={column.id} value={column.id}>{column.name || `Column ${index + 1}`}</option>)}
          </select>
        </label>}
      </div>
      {!singleSeries && <fieldset className={styles.series}>
        <legend>Value series</legend>
        {columns.map((column, index) => <label key={column.id}>
          <input type="checkbox" checked={series.includes(column.id)} onChange={() => toggleSeries(column.id)} />
          {column.name || `Column ${index + 1}`}
        </label>)}
      </fieldset>}
      <p className={styles.helper}>
        Plot numbers, percentages or currency amounts from the table. Blank and invalid values are skipped.
        {["pie", "donut"].includes(chartType) && " Allocation charts show positive values only; zero and negative values are omitted."}
        {chartType === "scatter" && " Each row needs numeric horizontal and vertical values."}
      </p>
      {hasData && <p className={styles.chartDescription}>{description}</p>}
      {exportError && <p className={styles.error} role="alert">{exportError}</p>}
      {hasData ? (
        <>
          <div className={styles.chart} ref={chartRef} role="img" aria-label={`${types[chartType]} chart`}>
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "line" ? <LineChart data={data} margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
                {axis}{selected.map((id, i) => <Line key={id} dataKey={id} name={getName(id)} stroke={colors[i % colors.length]} strokeWidth={2} dot={{ r: 3 }} />)}
              </LineChart> : chartType === "area" ? <AreaChart data={data} margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
                {axis}{selected.map((id, i) => <Area key={id} dataKey={id} name={getName(id)} stroke={colors[i % colors.length]} fill={colors[i % colors.length]} fillOpacity={0.16} />)}
              </AreaChart> : chartType === "bar" ? <BarChart data={data} margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
                {axis}{selected.map((id, i) => <Bar key={id} dataKey={id} name={getName(id)} fill={colors[i % colors.length]} />)}
              </BarChart> : chartType === "scatter" ? <ScatterChart margin={{ top: 16, right: 24, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={chartColors.grid} />
                <XAxis type="number" dataKey="x" name={getName(xColumn)} stroke={chartColors.muted} domain={["auto", "auto"]} />
                <YAxis type="number" dataKey={selected[0]} name={getName(selected[0])} stroke={chartColors.muted} width={55} domain={["auto", "auto"]} />
                <Tooltip contentStyle={chartTooltipStyle} cursor={{ strokeDasharray: "3 3" }} labelFormatter={(_, payload) => payload?.[0]?.payload?.label || ""} />
                <Scatter name={getName(selected[0])} data={scatterData} fill={colors[0]} />
              </ScatterChart> : <PieChart>
                <Tooltip contentStyle={chartTooltipStyle} />
                <Pie data={pieData} dataKey={selected[0]} nameKey="label" innerRadius={chartType === "donut" ? "50%" : 0} outerRadius="80%">
                  {pieData.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                </Pie>
              </PieChart>}
            </ResponsiveContainer>
          </div>
          <ul className={styles.legend}>{legend.map((item, index) => <li key={index}><span style={{ backgroundColor: item.color }} />{item.name}</li>)}</ul>
        </>
      ) : <p className={styles.chartEmpty}>Select a value column and add valid data to see your chart.</p>}
    </Panel>
  );
}

export default InvestmentChart;
