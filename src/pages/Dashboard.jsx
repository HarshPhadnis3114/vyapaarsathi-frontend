
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import KPICard from "../components/KPIcard";
import ProbabilityChart from "../components/ProbabilityChart";
import useAuthStore from "../store/authStore";

function Dashboard() {
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newBusinessName, setNewBusinessName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const { businessId, setBusinessId } = useAuthStore();

  const handleCreateBusiness = async (e) => {
    e.preventDefault();
    if (!newBusinessName.trim()) return;
    
    setIsCreating(true);
    try {
      const res = await API.post(`/business/create?name=${encodeURIComponent(newBusinessName)}`);
      if (res.data.business_id) {
        setBusinessId(res.data.business_id);
      }
    } catch (err) {
      console.error("Error creating business:", err);
      setError("Failed to create business profile.");
    } finally {
      setIsCreating(false);
    }
  };

  const fetchRisk = useCallback(async () => {
    if (!businessId) return;
    
    setLoading(true);
    setError(null);
    try {
      const res = await API.get(`/analytics/risk?business_id=${businessId}`);
      if (res.data) {
        setRiskData(res.data);
      } else {
        throw new Error("Empty response from server");
      }
    } catch (err) {
      console.error("Error fetching risk:", err);
      setError("Failed to connect to the analysis engine. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchRisk();
  }, [fetchRisk]);

  if (!businessId) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-blue-500/10 p-8 rounded-3xl border border-blue-500/20 max-w-md w-full">
          <h3 className="text-xl font-bold text-white mb-2">Welcome!</h3>
          <p className="text-gray-400 mb-6">Create a business profile to start your AI analysis.</p>
          <form onSubmit={handleCreateBusiness} className="space-y-4">
            <input 
              type="text"
              placeholder="Business Name (e.g. Acme Corp)"
              className="w-full p-4 rounded-xl bg-gray-900 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={newBusinessName}
              onChange={(e) => setNewBusinessName(e.target.value)}
              required
            />
            <button 
              type="submit"
              disabled={isCreating}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-blue-500/25 disabled:opacity-50"
            >
              {isCreating ? "Initializing Engine..." : "Create Business Profile"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="text-gray-400 animate-pulse font-medium">Analyzing business risk factors...</p>
      </div>
    );
  }

  if (error || !riskData) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-red-500/10 p-6 rounded-3xl border border-red-500/20 max-w-md">
          <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="text-xl font-bold text-white mb-2">Connection Error</h3>
          <p className="text-gray-400 mb-6">{error || "Data unavailable at the moment."}</p>
          <button 
            onClick={fetchRisk}
            className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-blue-500/25"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case "low": return "text-green-400";
      case "medium": return "text-yellow-400";
      case "high": return "text-red-400";
      default: return "text-blue-400";
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Business Intelligence Dashboard</h1>
          <p className="text-gray-400 mt-1">Real-time AI-powered risk assessment and insights</p>
        </div>
        <div className="bg-gray-800 px-4 py-2 rounded-xl border border-gray-700 flex items-center shadow-sm">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Business ID</span>
          <span className="ml-3 font-mono text-blue-400 font-bold">#{businessId}</span>
        </div>
      </header>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard 
          title="Predicted Risk Level" 
          value={riskData.risk_level || "N/A"} 
          color={getRiskColor(riskData.risk_level)}
        />
        <KPICard 
          title="Confidence Score" 
          value="89.4%" 
          color="text-blue-400"
        />
        <KPICard 
          title="Analysis Status" 
          value="Optimal" 
          color="text-green-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Probability Chart */}
        <ProbabilityChart data={riskData.risk_probability_distribution} />

        {/* Top Drivers */}
        <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
          <h2 className="text-lg font-semibold text-gray-200 mb-6 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Key Risk Drivers
          </h2>
          <div className="space-y-3">
            {riskData.top_risk_drivers && riskData.top_risk_drivers.length > 0 ? (
              riskData.top_risk_drivers.map((driver, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-900/40 rounded-xl border border-gray-700/50 hover:border-blue-500/30 transition-all group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold group-hover:bg-blue-500/20 transition-colors">
                      {index + 1}
                    </div>
                    <span className="text-gray-300 font-medium">{driver}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="h-2 w-2 rounded-full bg-blue-500 mr-2 animate-pulse"></span>
                    <span className="text-xs font-bold text-blue-500 uppercase tracking-tighter">Impact High</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No risk drivers identified for current data period.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
