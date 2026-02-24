
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

function ProbabilityChart({ data }) {
  if (!data) return null;

  const chartData = [
    { name: "Low", value: data.low || 0, color: "#10b981" },
    { name: "Medium", value: data.medium || 0, color: "#f59e0b" },
    { name: "High", value: data.high || 0, color: "#ef4444" },
  ];

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 min-h-[320px]">
      <h2 className="text-lg font-semibold text-gray-200 mb-6">Risk Probability Distribution</h2>
      <div className="h-60 min-h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis 
              dataKey="name" 
              stroke="#9ca3af" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false} 
            />
            <YAxis 
              stroke="#9ca3af" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
            />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Probability']}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ProbabilityChart;
