
function KPICard({ title, value, color }) {
  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
      <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</h2>
      <div className={`text-3xl font-bold mt-2 ${color}`}>
        {value}
      </div>
    </div>
  );
}

export default KPICard;
