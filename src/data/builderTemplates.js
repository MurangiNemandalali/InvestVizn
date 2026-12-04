export const builderTemplates = {
  performance: {
    label: "Portfolio performance",
    chartType: "line",
    matrix: [
      ["Period", "Portfolio return (%)", "Benchmark return (%)"],
      ["Q1", "3.2", "2.5"], ["Q2", "4.1", "3.4"], ["Q3", "-1.2", "-0.8"], ["Q4", "5.3", "4.6"],
    ],
  },
  allocation: {
    label: "Asset allocation",
    chartType: "donut",
    matrix: [
      ["Asset class", "Allocation (%)"],
      ["Equities", "50"], ["Fixed income", "30"], ["Alternatives", "15"], ["Cash", "5"],
    ],
  },
  returns: {
    label: "Manager return comparison",
    chartType: "bar",
    matrix: [
      ["Manager", "Return (%)", "Benchmark (%)"],
      ["Manager A", "8.5", "7.2"], ["Manager B", "6.8", "7.2"], ["Manager C", "9.1", "7.2"],
    ],
  },
  risk: {
    label: "Risk vs return",
    chartType: "scatter",
    matrix: [
      ["Investment", "Volatility (%)", "Return (%)"],
      ["Bonds", "4.2", "5.1"], ["Balanced", "8.5", "7.4"], ["Equities", "15.1", "10.2"],
    ],
  },
};
