
import {
    ResponsiveContainer, LineChart, Line,
    BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, Legend
  } from "recharts";
  
  export default function SleepChart({ data, view, devices }) {
    return (
      <div className="chart">
        <ResponsiveContainer width="100%" height="100%">
          {view === "values" ? (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="night" />
              <YAxis />
              <Tooltip />
              <Legend />
              {devices.map(d => (
                <Line
                  key={d.id}
                  dataKey={d.id}
                  name={d.name}
                  stroke={d.color}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="night" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="dWrist" name="Polar − Wrist" fill="#2563eb" />
              <Bar dataKey="dWaist" name="Polar − Waist" fill="#0f8a68" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  }
  