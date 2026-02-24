
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";

function ForecastChart({ data }) {
  // Assuming data structure: { historical: [{ds, y}], forecast: [{ds, yhat, yhat_lower, yhat_upper}] }
  
  const combinedData = [
    ...data.historical.map(d => ({ 
      date: new Date(d.ds).toLocaleDateString(), 
      actual: d.y, 
      type: 'historical' 
    })),
    ...data.forecast.map(d => ({ 
      date: new Date(d.ds).toLocaleDateString(), 
      predicted: d.yhat, 
      lower: d.yhat_lower, 
      upper: d.yhat_upper, 
      type: 'forecast' 
    }))
  ];

  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 min-h-[384px]">
      <h2 className="text-lg font-semibold text-gray-200 mb-6">Revenue Forecast (30 Days)</h2>
      <div className="h-72 min-h-[288px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={combinedData}>
            <defs>
              <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="#9ca3af" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              minTickGap={30}
            />
            <YAxis 
              stroke="#9ca3af" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(value) => `₹${value}`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              itemStyle={{ fontSize: '12px' }}
            />
            <Legend verticalAlign="top" height={36}/>
            
            {/* Confidence Interval */}
            <Area
              type="monotone"
              dataKey="upper"
              stroke="none"
              fill="#3b82f6"
              fillOpacity={0.1}
              connectNulls
            />
            <Area
              type="monotone"
              dataKey="lower"
              stroke="none"
              fill="#3b82f6"
              fillOpacity={0.1}
              connectNulls
            />
            
            <Line 
              type="monotone" 
              dataKey="actual" 
              stroke="#10b981" 
              strokeWidth={3} 
              dot={false} 
              name="Historical Revenue"
            />
            <Line 
              type="monotone" 
              dataKey="predicted" 
              stroke="#3b82f6" 
              strokeWidth={3} 
              strokeDasharray="5 5" 
              dot={false} 
              name="AI Prediction"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ForecastChart;
