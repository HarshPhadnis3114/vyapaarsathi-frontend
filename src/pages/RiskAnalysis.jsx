
import { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import ShapBarChart from "../components/ShapBarChart";
import useAuthStore from "../store/authStore";

function RiskAnalysis() {
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const businessId = useAuthStore((state) => state.businessId);

  const fetchRiskAnalysis = useCallback(async () => {
    if (!businessId) return;
    
    setLoading(true);
    setError(null);
    try {
      // Fetch both risk classification and SHAP explanations
      // Note: Backend returns { predicted_risk_level, probability_distribution, top_explanations }
      const res = await API.get(`/analytics/risk/explain?business_id=${businessId}`);

      if (res.data && res.data.error) {
        setError(res.data.error);
        return;
      }

      if (res.data) {
        // Transform top_explanations list into a dictionary for the chart if needed
        const shapValues = {};
        if (res.data.top_explanations) {
          res.data.top_explanations.forEach(item => {
            shapValues[item.feature] = item.impact;
          });
        }

        setAnalysisData({
          ...res.data,
          shap_values: shapValues
        });
      } else {
        throw new Error("Analysis data is incomplete");
      }
    } catch (err) {
      console.error("Error fetching risk analysis:", err);
      setError("Unable to generate deep risk factors. Please ensure transactions are uploaded.");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    fetchRiskAnalysis();
  }, [fetchRiskAnalysis]);

  if (!businessId) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-blue-500/10 p-8 rounded-3xl border border-blue-500/20 max-w-md">
          <h3 className="text-xl font-bold text-white mb-2">Explainability Disabled</h3>
          <p className="text-gray-400 mb-6">Create a business profile to view AI factor attribution.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <p className="text-gray-400 animate-pulse font-medium">Deconstructing AI model decisions...</p>
      </div>
    );
  }

  if (error || !analysisData) {
    return (
      <div className="flex flex-col justify-center items-center h-[80vh] text-center px-4">
        <div className="bg-purple-500/10 p-6 rounded-3xl border border-purple-500/20 max-w-md">
          <svg className="w-12 h-12 text-purple-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-xl font-bold text-white mb-2">Analysis Unavailable</h3>
          <p className="text-gray-400 mb-6">{error || "AI explainability requires more transaction history."}</p>
          <button 
            onClick={fetchRiskAnalysis}
            className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-bold transition-all"
          >
            Retry Analysis
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-white tracking-tight">Advanced Risk Analysis</h1>
        <p className="text-gray-400 mt-1">Deep dive into AI model decision making and risk factor attribution</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {analysisData.shap_values && Object.keys(analysisData.shap_values).length > 0 ? (
            <ShapBarChart shapValues={analysisData.shap_values} />
          ) : (
            <div className="bg-gray-800 p-12 rounded-2xl border border-gray-700 text-center text-gray-500">
              SHAP attribution data could not be visualized.
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg">
            <h2 className="text-lg font-bold text-white mb-4">Risk Factors Breakdown</h2>
            <div className="space-y-4">
              {analysisData.top_explanations && analysisData.top_explanations.length > 0 ? (
                analysisData.top_explanations.map((item, idx) => (
                  <div key={idx} className="flex flex-col">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-300 font-medium capitalize">{item.feature.replace(/_/g, ' ')}</span>
                      <span className={item.impact > 0 ? "text-red-400" : "text-green-400"}>
                        {item.impact > 0 ? "+" : ""}{(item.impact * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-900 rounded-full h-1.5">
                      <div 
                        className={`h-1.5 rounded-full ${item.impact > 0 ? "bg-red-500" : "bg-green-500"}`}
                        style={{ width: `${Math.min(Math.abs(item.impact) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] text-gray-500 mt-1 italic">{item.effect}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No attribution data available.</p>
              )}
            </div>
          </div>

          <div className="bg-purple-600/20 border border-purple-500/30 p-6 rounded-2xl shadow-lg">
            <h3 className="text-purple-400 font-bold mb-2 flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              What is SHAP?
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              SHAP (SHapley Additive exPlanations) values quantify the contribution of each feature to the final risk score. Positive values (red) increase the predicted risk, while negative values (green) decrease it.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RiskAnalysis;
