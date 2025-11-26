import React, { useState, useEffect } from 'react';

interface Route {
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  isBaseline: boolean;
}

interface ComparisonResult {
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  percentDiff: number;
  compliant: boolean;
  isBaseline: boolean;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const CompareTab: React.FC = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [comparison, setComparison] = useState<ComparisonResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const response = await fetch(`${API_BASE}/routes`);
      const data = await response.json();
      setRoutes(data);
    } catch (err) {
      console.error('Failed to fetch routes:', err);
    }
  };

  const handleCompare = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/routes/comparison`);
      if (!response.ok) throw new Error('Failed to compare routes');
      const data = await response.json();
      setComparison(Array.isArray(data) ? data : [data]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const baselineRoute = routes.find(r => r.isBaseline);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Compare Routes</h2>
        <p className="text-sm text-gray-600 mt-1">Compare all routes against the baseline to evaluate compliance</p>
      </div>

      {/* Baseline Info */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="bg-blue-100 rounded-lg p-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700 mb-1">Current Baseline Route</p>
            {baselineRoute ? (
              <p className="text-lg font-semibold text-gray-900">
                {baselineRoute.routeId} - {baselineRoute.vesselType} ({baselineRoute.year})
              </p>
            ) : (
              <p className="text-red-600 text-sm">No baseline set. Please set a baseline in the Routes tab first.</p>
            )}
          </div>
        </div>
      </div>

      {/* Compare Button */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
        <p className="text-sm text-gray-600 mb-4">
          Compare all routes against the baseline to see their compliance status and percentage difference.
        </p>
        <button
          onClick={handleCompare}
          disabled={loading || !baselineRoute}
          className="w-full px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Comparing...' : 'Compare All Routes vs Baseline'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Comparison Results */}
      {comparison.length > 0 && (
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-900">Comparison Results</h3>
            <p className="text-sm text-gray-600 mt-1">
              All routes compared against baseline: {baselineRoute?.routeId}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Route ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vessel / Fuel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    GHG Intensity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    % Difference
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {comparison.map((result, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {result.routeId}
                      {result.isBaseline && (
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Baseline
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {result.vesselType} / {result.fuelType}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {result.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                      {result.ghgIntensity.toFixed(2)} gCO₂e/MJ
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`font-semibold ${
                        result.percentDiff > 0 ? 'text-red-600' : result.percentDiff < 0 ? 'text-green-600' : 'text-gray-600'
                      }`}>
                        {result.percentDiff > 0 ? '+' : ''}
                        {result.percentDiff.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        result.compliant
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {result.compliant ? 'Compliant' : 'Non-Compliant'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompareTab;
