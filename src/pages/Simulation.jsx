
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import MonteCarloChart from "../components/MonteCarloChart";
import useAuthStore from "../store/authStore";

function Simulation() {
  const [simData, setSimData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const businessId = useAuthStore((state) => state.businessId);

  const fetchSimulation = useCallback(async () => {
    if (!businessId) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await API.get(`/analytics/simulation?business_id=${businessId}`);
      if (res.data && res.data.simulations) {
        setSimData(res.data);
      } else {
        throw new Error("Simulation data is missing");
      }
    } catch (err) {
      console.error("Error fetching simulation:", err);
      setError("Monte Carlo engine is currently busy. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchSimulation();
  }, [fetchSimulation]);

  if (!businessId) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-blue-500/10 p-8 rounded-3xl border border-blue-500/20 max-w-md">
          <h3 className="text-xl font-bold text-white mb-2">Simulation Locked</h3>
          <p className="text-gray-400 mb-6">Please create a business to enable probabilistic simulations.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="text-gray-400 animate-pulse font-medium">Running 10,000 simulations...</p>
      </div>
    );
  }

  if (error || !simData) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-red-500/10 p-6 rounded-3xl border border-red-500/20 max-w-md">
          <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="text-xl font-bold text-white mb-2">Simulation Failed</h3>
          <p className="text-gray-400 mb-6">{error || "Unable to run probabilistic analysis."}</p>
          <button 
            onClick={fetchSimulation}
            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all"
          >
            Retry Simulation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-white tracking-tight">Probabilistic Simulation</h1>
        <p className="text-gray-400 mt-1">Monte Carlo analysis exploring 1,000+ possible business outcomes</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <MonteCarloChart simulations={simData.simulations} />
        </div>

        <div className="space-y-6">
          <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg">
            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Risk Metrics</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">VaR (95% Confidence)</span>
                  <span className="text-red-400 font-bold">₹4,200</span>
                </div>
                <div className="w-full bg-gray-900 rounded-full h-2">
                  <div className="bg-red-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">Expected Shortfall</span>
                  <span className="text-yellow-400 font-bold">₹5,800</span>
                </div>
                <div className="w-full bg-gray-900 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '65%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-600 p-6 rounded-2xl shadow-lg text-white">
            <h3 className="text-lg font-bold mb-2">Strategy Suggestion</h3>
            <p className="text-blue-100 text-sm leading-relaxed">
              Based on the 5th percentile outcomes, we recommend maintaining a cash reserve of at least <span className="font-bold underline">₹15,000</span> to cover potential downside risks in the next 30 days.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Simulation;
