
export default function StatCards({ rows, variable, devices }) {
    const average = (id) => {
      if (!rows.length) return 0;
  
      return rows.reduce(
        (sum, r) => sum + r[`${id}_${variable.key}`], 0
      ) / rows.length;
    };
  
    const polar = average("polar");
  
    return (
      <div className="stats">
        {devices.map(device => {
          const value = average(device.id);
          const difference = polar - value;
  
          return (
            <div
              className="stat-card"
              key={device.id}
              style={{ "--accent": device.color }}
            >
              <span>{device.name}</span>
              <strong>{value.toFixed(1)} {variable.unit}</strong>
              {/* <small>
                {device.id === "polar"
                  ? "Reference average"
                  : `Difference: ${difference >= 0 ? "+" : ""}${difference.toFixed(1)}`}
              </small> */}
            </div>
          );
        })}
      </div>
    );
  }
  