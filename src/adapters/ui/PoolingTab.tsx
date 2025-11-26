import React, { useState } from 'react';

interface AvailableMember {
  shipId: string;
  cbBefore: number;
  status: 'surplus' | 'deficit';
}

interface PoolMember {
  poolId: string;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

interface Pool {
  id: string;
  year: number;
  members: PoolMember[];
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const PoolingTab: React.FC = () => {
  const [year, setYear] = useState('2025');
  const [availableMembers, setAvailableMembers] = useState<AvailableMember[]>([]);
  const [selectedShips, setSelectedShips] = useState<Set<string>>(new Set());
  const [createdPool, setCreatedPool] = useState<Pool | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAvailableMembers = async () => {
    if (!year) {
      alert('Please enter a year');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/pools/available-members?year=${year}`);
      if (!response.ok) throw new Error('Failed to fetch available members');
      const data = await response.json();
      setAvailableMembers(data.availableMembers || []);
      setSelectedShips(new Set());
      setCreatedPool(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleShipSelection = (shipId: string) => {
    const newSelection = new Set(selectedShips);
    if (newSelection.has(shipId)) {
      newSelection.delete(shipId);
    } else {
      newSelection.add(shipId);
    }
    setSelectedShips(newSelection);
  };

  const handleCreatePool = async () => {
    if (selectedShips.size < 2) {
      alert('Please select at least 2 ships to create a pool');
      return;
    }

    const members = availableMembers
      .filter(m => selectedShips.has(m.shipId))
      .map(m => ({ shipId: m.shipId, cbBefore: m.cbBefore }));

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/pools`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: parseInt(year),
          members
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create pool');
      }

      const pool = await response.json();
      setCreatedPool(pool);
      alert('Pool created successfully!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalCB = availableMembers
    .filter(m => selectedShips.has(m.shipId))
    .reduce((sum, m) => sum + m.cbBefore, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Pooling (Article 21)</h2>
        <p className="text-sm text-gray-600 mt-1">Create pools to transfer surplus between ships</p>
      </div>

      {/* Year Selection */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Ships for Pooling</h3>
        
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Year <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2025"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={fetchAvailableMembers}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Loading...' : 'Load Ships'}
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}
      </div>

      {/* Available Ships */}
      {availableMembers.length > 0 && (
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Available Ships ({availableMembers.length})
          </h3>

          <div className="space-y-2 mb-4">
            {availableMembers.map((member) => (
              <label
                key={member.shipId}
                className="flex items-center p-3 border border-gray-200 rounded-md hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedShips.has(member.shipId)}
                  onChange={() => toggleShipSelection(member.shipId)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div className="ml-3 flex-1 flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">{member.shipId}</span>
                  <div className="flex items-center gap-4">
                    <span className={`text-sm font-semibold ${
                      member.cbBefore >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {member.cbBefore >= 0 ? '+' : ''}{member.cbBefore.toFixed(2)} gCO₂eq
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      member.status === 'surplus' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {member.status}
                    </span>
                  </div>
                </div>
              </label>
            ))}
          </div>

          {selectedShips.size > 0 && (
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between items-center mb-4 bg-gray-50 p-4 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Selected Ships</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{selectedShips.size}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total CB</p>
                  <p className={`text-2xl font-bold mt-1 ${
                    totalCB >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {totalCB >= 0 ? '+' : ''}{totalCB.toFixed(2)} gCO₂eq
                  </p>
                </div>
              </div>

              {totalCB < 0 && (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-md mb-4 text-sm">
                  ⚠️ Warning: Total CB is negative. Pool cannot be created with negative total CB.
                </div>
              )}

              <button
                onClick={handleCreatePool}
                disabled={loading || selectedShips.size < 2 || totalCB < 0}
                className="w-full px-6 py-2.5 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Creating Pool...' : 'Create Pool'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Created Pool Result */}
      {createdPool && (
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="bg-green-50 border-b border-green-200 px-6 py-4">
            <h3 className="text-lg font-semibold text-green-900">
              Pool Created Successfully
            </h3>
            <p className="text-sm text-green-700 mt-1">Pool ID: <span className="font-mono font-semibold">{createdPool.id}</span></p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ship ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CB Before
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CB After
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Change
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {createdPool.members.map((member, idx) => {
                  const change = member.cbAfter - member.cbBefore;
                  return (
                    <tr key={member.shipId} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {member.shipId}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                        member.cbBefore >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {member.cbBefore >= 0 ? '+' : ''}{member.cbBefore.toFixed(2)} gCO₂eq
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                        member.cbAfter >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {member.cbAfter >= 0 ? '+' : ''}{member.cbAfter.toFixed(2)} gCO₂eq
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`font-semibold ${
                          change > 0 ? 'text-green-600' : change < 0 ? 'text-blue-600' : 'text-gray-600'
                        }`}>
                          {change > 0 ? '↑ +' : change < 0 ? '↓ ' : ''}{Math.abs(change).toFixed(2)} gCO₂eq
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {availableMembers.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-lg shadow border border-gray-200">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p className="text-gray-500 mt-4 text-sm font-medium">No ships loaded</p>
          <p className="text-gray-400 text-sm mt-1">Click "Load Ships" to view ships available for pooling</p>
        </div>
      )}
    </div>
  );
};

export default PoolingTab;
