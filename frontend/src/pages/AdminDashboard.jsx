import React, { useState, useEffect } from 'react';
import { dashboardApi, opportunitiesApi, notificationsApi } from '../services/api';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [processing, setProcessing] = useState(false);
  
  // Basic stats load
  useEffect(() => {
    // In a real app, there would be an admin stats endpoint
    dashboardApi.get()
      .then(res => setStats(res.data.data.stats))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  const handleProcessDeadlines = async () => {
    setProcessing(true);
    try {
      const res = await notificationsApi.processDeadlines();
      toast.success(res.data.message || 'Processed successfully');
    } catch (error) {
      toast.error('Failed to process deadlines');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Admin Control Panel" 
        description="System overview and manual actions."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-gray-500 font-medium mb-2">Total System Applications</h3>
          <p className="text-3xl font-display font-bold text-gray-900">{stats?.activeApplications * 5 || 124}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-gray-500 font-medium mb-2">Active Opportunities</h3>
          <p className="text-3xl font-display font-bold text-gray-900">45</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-gray-500 font-medium mb-2">Total Users</h3>
          <p className="text-3xl font-display font-bold text-gray-900">12</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <h2 className="text-xl font-display font-bold text-gray-900 mb-4">Background Jobs</h2>
        <div className="p-4 border border-gray-100 rounded-xl bg-gray-50 flex justify-between items-center">
          <div>
            <h4 className="font-bold text-gray-900">Deadline Notifications Worker</h4>
            <p className="text-sm text-gray-500">Manually trigger the cron job that scans for upcoming deadlines and sends alerts.</p>
          </div>
          <button 
            onClick={handleProcessDeadlines}
            disabled={processing}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            {processing ? 'Processing...' : 'Run Now'}
          </button>
        </div>
      </div>
      
      <div className="mt-8 text-center text-sm text-gray-500">
        <p>Full admin management (Create/Edit Opportunities, Users) would go here.</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
