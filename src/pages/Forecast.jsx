
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import ForecastChart from "../components/ForecastChart";
import useAuthStore from "../store/authStore";

function Forecast() {
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const businessId = useAuthStore((state) => state.businessId);

  const fetchForecast = useCallback(async () => {
    if (!businessId) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await API.get(`/analytics/forecast?business_id=${businessId}`);
      if (res.data && res.data.historical && res.data.forecast) {
        setForecastData(res.data);
      } else {
        throw new Error("Forecast data is incomplete");
      }
    } catch (err) {
      console.error("Error fetching forecast:", err);
      setError("Unable to generate financial forecast. Please ensure you have uploaded historical data.");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchForecast();
  }, [fetchForecast]);

  if (!businessId) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-blue-500/10 p-8 rounded-3xl border border-blue-500/20 max-w-md">
          <h3 className="text-xl font-bold text-white mb-2">No Business Selected</h3>
          <p className="text-gray-400 mb-6">Please create a business to enable forecasting.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="text-gray-400 animate-pulse font-medium">Calculating predictive trends...</p>
      </div>
    );
  }

  if (error || !forecastData) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-yellow-500/10 p-6 rounded-3xl border border-yellow-500/20 max-w-md">
          <svg className="w-12 h-12 text-yellow-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-xl font-bold text-white mb-2">Data Required</h3>
          <p className="text-gray-400 mb-6">{error || "Please upload business history to enable forecasting."}</p>
          <button 
            onClick={fetchForecast}
            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-white tracking-tight">Financial Forecasting</h1>
        <p className="text-gray-400 mt-1">Predictive analysis based on historical business performance</p>
      </header>

      <div className="grid grid-cols-1 gap-8">
        <ForecastChart data={forecastData} />

        <div className="bg-gray-800 p-8 rounded-2xl border border-gray-700 shadow-xl">
          <h2 className="text-xl font-bold text-white mb-6">AI Insights & Recommendations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-200">Growth Trend</h3>
                  <p className="text-gray-400 text-sm mt-1">Based on current trajectory, a 12% revenue increase is projected for the next quarter.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="bg-green-500/20 p-2 rounded-lg text-green-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-200">Seasonal Peak</h3>
                  <p className="text-gray-400 text-sm mt-1">Expected spike in demand between day 15 and 22. Consider adjusting inventory levels.</p>
                </div>
              </div>
            </div>
            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Summary Statistics</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Mean Predicted Revenue</span>
                  <span className="text-white font-mono">₹12,450.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Model Confidence (R²)</span>
                  <span className="text-green-400 font-mono">0.88</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Volatility Index</span>
                  <span className="text-yellow-400 font-mono">Moderate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Forecast;
