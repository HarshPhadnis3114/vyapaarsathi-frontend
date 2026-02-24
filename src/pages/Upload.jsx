
import { useState } from "react";
import API from "../services/api";
import useAuthStore from "../store/authStore";

function Upload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const businessId = useAuthStore((state) => state.businessId);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage({ type: "error", text: "Please select a file first." });
      return;
    }

    if (!businessId) {
      setMessage({ type: "error", text: "Business ID not found. Please try logging in again." });
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      // Corrected endpoint and added business_id as query param
      await API.post(`/upload/transactions?business_id=${businessId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage({ type: "success", text: "File uploaded and processed successfully!" });
      setFile(null);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: err.response?.data?.detail || "Upload failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-500">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">Data Upload Center</h1>
        <p className="mt-4 text-lg text-gray-400">
          Upload your business data (CSV) to generate AI-driven risk analysis and forecasts.
        </p>
      </div>

      {!businessId && (
        <div className="mb-8 p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-2xl text-yellow-400 text-center">
          <p className="font-medium">⚠️ No business associated with your account. Create one to enable uploads.</p>
        </div>
      )}

      <div className="bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-700">
        <div className="p-8">
          <form onSubmit={handleUpload} className="space-y-8">
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all ${
                isDragging 
                  ? "border-blue-500 bg-blue-500/5" 
                  : "border-gray-600 hover:border-gray-500 bg-gray-900/50"
              }`}
            >
              <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileChange}
                accept=".csv"
              />
              
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center border border-gray-700">
                  <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                
                {file ? (
                  <div className="animate-in zoom-in duration-300">
                    <p className="text-xl font-semibold text-white">{file.name}</p>
                    <p className="text-sm text-gray-500 mt-1">{(file.size / 1024).toFixed(2)} KB</p>
                    <button 
                      type="button" 
                      onClick={() => setFile(null)}
                      className="mt-4 text-sm text-red-400 hover:text-red-300 font-medium"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="text-xl font-medium text-gray-300">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Supported formats: CSV (Required columns: date, description, income, expense)
                    </p>
                  </div>
                )}
              </div>
            </div>

            {message && (
              <div className={`p-4 rounded-xl border flex items-center space-x-3 animate-in slide-in-from-top-2 duration-300 ${
                message.type === "success" 
                  ? "bg-green-500/10 border-green-500/50 text-green-400" 
                  : "bg-red-500/10 border-red-500/50 text-red-400"
              }`}>
                {message.type === "success" ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                )}
                <span className="font-medium">{message.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !file || !businessId}
              className={`w-full flex justify-center items-center py-4 px-6 rounded-2xl text-lg font-bold transition-all shadow-lg ${
                loading || !file || !businessId
                  ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-500 text-white hover:shadow-blue-500/20"
              }`}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing Data...
                </>
              ) : (
                "Process Business Data"
              )}
            </button>
          </form>
        </div>
        
        <div className="bg-gray-900/50 p-6 border-t border-gray-700">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-400 leading-relaxed">
                <span className="font-semibold text-gray-300">Security Note:</span> Your data is encrypted during transit and processed in a secure isolated environment. We comply with standard data protection regulations to ensure your business intelligence remains private.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Upload;
