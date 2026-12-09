
import { Activity } from "lucide-react";

export default function Header({ count }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={25} />
        </div>
        <div>
          <h1>Polar & ActiGraph comparison</h1>
        </div>
      </div>
    </header>
  );
}
