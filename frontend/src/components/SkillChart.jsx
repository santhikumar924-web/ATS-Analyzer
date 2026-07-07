import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function SkillChart({ keywordAnalysis }) {
  const entries = Object.entries(keywordAnalysis || {}).slice(0, 10);
  if (!entries.length) return <p className="empty-msg">No keyword data available</p>;

  const labels = entries.map(([k]) => k);
  const resumeCounts = entries.map(([, v]) => v.resume);
  const jdCounts = entries.map(([, v]) => v.jd);

  const data = {
    labels,
    datasets: [
      { label: "Your resume", data: resumeCounts, backgroundColor: "#534AB7", borderRadius: 4 },
      { label: "Job description", data: jdCounts, backgroundColor: "#AFA9EC", borderRadius: 4 },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: "index", intersect: false },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 11 } } },
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: "rgba(0,0,0,0.05)" } },
    },
  };

  return (
    <div>
      <div className="chart-legend">
        <span><span className="legend-dot" style={{ background: "#534AB7" }} /> Your resume</span>
        <span><span className="legend-dot" style={{ background: "#AFA9EC" }} /> Job description</span>
      </div>
      <div style={{ height: 240 }}>
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
