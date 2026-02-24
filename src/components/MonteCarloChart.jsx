
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";

function MonteCarloChart({ simulations }) {
  // Convert array of numbers to histogram data
  const bins = 20;
  const min = Math.min(...simulations);
  const max = Math.max(...simulations);
  const range = max - min;
  const step = range / bins;
  
  const histogram = Array.from({ length: bins }, (_, i) => {
    const start = min + i * step;
    const end = start + step;
    const count = simulations.filter(v => v >= start && v < end).length;
    return {
      range: `₹${Math.round(start)} - ₹${Math.round(end)}`,
      count,
      mid: (start + end) / 2
    };
  });

  const mean = simulations.reduce((a, b) => a + b, 0) / simulations.length;

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 min-h-[384px]">
      <h2 className="text-lg font-semibold text-gray-200 mb-6">Outcome Distribution (Monte Carlo)</h2>
      <div className="h-72 min-h-[288px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={histogram}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
            <XAxis 
              dataKey="range" 
              stroke="#9ca3af" 
              fontSize={10} 
              tickLine={false} 
              axisLine={false}
              hide
            />
            <YAxis 
              stroke="#9ca3af" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
              contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
            />
            <ReferenceLine x={histogram.find(h => mean >= h.mid - step/2 && mean <= h.mid + step/2)?.range} stroke="#ef4444" label={{ position: 'top', value: 'Mean', fill: '#ef4444', fontSize: 12 }} />
            <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 text-center">
        <span className="text-sm text-gray-400">Total Simulations: </span>
        <span className="text-sm font-bold text-white">{simulations.length}</span>
      </div>
    </div>
  );
}

export default MonteCarloChart;
