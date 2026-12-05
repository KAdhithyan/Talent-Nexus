import "../styles/Cards.css";

function StatCard({ title, value, color }) {
  return (
    <div className="stat-card">
      <div
        className="card-top"
        style={{ background: color }}
      ></div>

      <h3>{title}</h3>

      <h1>{value}</h1>
    </div>
  );
}

export default StatCard;