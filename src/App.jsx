import { useEffect, useMemo, useState } from "react";
import { Activity } from "lucide-react";

import Header from "./components/Header";
import StatCards from "./components/StatCards";
import SleepChart from "./components/SleepChart";
import SleepTable from "./components/SleepTable";
import { loadDefaults } from "./utils/excel";

const DATASETS = {
  sleep: {
    tab: "Sleep",
    eyebrow: "SLEEP MONITORING",
    title: "Night-by-night analysis",
    subtitle: "Compare sleep measurements across three devices.",
    panelTitle: "Sleep measurements",
    pickTitle: "Select nights",
    pickHint: "Untick a night to exclude it from the analysis.",
    variables: [
      { key: "TST", label: "Total sleep time", unit: "min" },
      { key: "WASO", label: "WASO", unit: "min" },
      { key: "eff", label: "Sleep efficiency", unit: "%" },
      { key: "awak", label: "Awakenings", unit: "n" }
    ]
  },
  activity: {
    tab: "Physical activity",
    eyebrow: "ACTIVITY MONITORING",
    title: "Day-by-day analysis",
    subtitle: "Compare physical activity measurements across three devices.",
    panelTitle: "Activity measurements",
    pickTitle: "Select days",
    pickHint: "Untick a day to exclude it from the analysis.",
    variables: [
      { key: "steps", label: "Steps", unit: "steps" },
      { key: "sedentary", label: "Sedentary time", unit: "min" },
      { key: "light", label: "Light activity", unit: "min" },
      { key: "mvpa", label: "MVPA", unit: "min" }
    ]
  }
};

const DEVICES = [
  { id: "polar", name: "Polar", color: "#c2255c" },
  { id: "wrist", name: "ActiGraph wrist", color: "#2563eb" },
  { id: "waist", name: "ActiGraph waist", color: "#0f8a68" }
];

export default function App() {
  const [datasets, setDatasets] = useState({ sleep: [], activity: [] });
  const [kind, setKind] = useState("sleep");
  const [selected, setSelected] = useState("TST");
  const [view, setView] = useState("values");
  const [off, setOff] = useState(new Set());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDefaults()
      .then(({ data, error }) => {
        setDatasets(data);
        if (error) setError(error);
      })
      .finally(() => setLoading(false));
  }, []);

  const config = DATASETS[kind];
  const data = datasets[kind];
  const variable =
    config.variables.find(v => v.key === selected) ?? config.variables[0];

  function switchDataset(next) {
    setKind(next);
    setSelected(DATASETS[next].variables[0].key);
    setOff(new Set());
  }

  const rows = useMemo(
    () => data.filter(r => !off.has(r.night)),
    [data, off]
  );

  const chartData = rows.map(r => ({
    night: r.night,
    polar: r[`polar_${variable.key}`],
    wrist: r[`wrist_${variable.key}`],
    waist: r[`waist_${variable.key}`],
    dWrist: r[`polar_${variable.key}`] - r[`wrist_${variable.key}`],
    dWaist: r[`polar_${variable.key}`] - r[`waist_${variable.key}`]
  }));




  return (
    <main className="dashboard">
      <Header count={data.length}  />

      <div className="controls dataset-tabs">
        {Object.entries(DATASETS).map(([id, d]) => (
          <button
            key={id}
            className={kind === id ? "active" : ""}
            onClick={() => switchDataset(id)}
          >
            {d.tab}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="empty">Loading data...</div>
      ) : (
        <>
          <section className="welcome">
            <div>
              <span className="eyebrow">{config.eyebrow}</span>
              <h2>{config.title}</h2>
              <p>{config.subtitle}</p>
            </div>
            <Activity size={38} color="#2563eb" />
          </section>

          <StatCards rows={rows} variable={variable} devices={DEVICES} />

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3>{config.panelTitle}</h3>
                <p>
                  {variable.label} ({variable.unit})
                </p>
              </div>

              <div className="controls">
                <select
                  value={variable.key}
                  onChange={e => setSelected(e.target.value)}
                >
                  {config.variables.map(v => (
                    <option key={v.key} value={v.key}>
                      {v.label}
                    </option>
                  ))}
                </select>

                <button
                  className={view === "values" ? "active" : ""}
                  onClick={() => setView("values")}
                >
                  Values
                </button>

                <button
                  className={view === "diff" ? "active" : ""}
                  onClick={() => setView("diff")}
                >
                  Differences
                </button>
              </div>
            </div>

            {rows.length ? (
              <SleepChart data={chartData} view={view} devices={DEVICES} />
            ) : (
              <div className="empty">
                {data.length ? "Nothing selected." : "No data loaded."}
              </div>
            )}
          </section>



          <section className="panel">
            <h3>Detailed comparison</h3>
            <p className="muted">Difference = Polar minus ActiGraph.</p>
            <SleepTable rows={rows} variable={variable.key} />
          </section>
        </>
      )}

    
    </main>
  );
}