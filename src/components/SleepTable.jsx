
export default function SleepTable({ rows, variable }) {
    const value = (row, device) =>
      Number(row[`${device}_${variable}`]).toFixed(1);
  
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Night</th>
              <th>Polar</th>
              <th>Wrist</th>
              <th>Waist</th>
              {/* <th>Polar − Wrist</th>
              <th>Polar − Waist</th> */}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.night}>
                <td>{row.night}</td>
                <td>{value(row, "polar")}</td>
                <td>{value(row, "wrist")}</td>
                <td>{value(row, "waist")}</td>
                {/* <td>
                  {(row[`polar_${variable}`] -
                    row[`wrist_${variable}`]).toFixed(1)}
                </td>
                <td>
                  {(row[`polar_${variable}`] -
                    row[`waist_${variable}`]).toFixed(1)}
                </td> */}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  