import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, Compass, ArrowRight, Award, AlertCircle } from 'lucide-react';
import { dashboardApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import OpportunityCard from '../components/OpportunityCard';
import DeadlineItem from '../components/DeadlineItem';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.get()
      .then(res => setData(res.data.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullPage />;

  const profileCompletion = data?.profileCompletion ?? 0;
  
  // App stats chart formatting
  const statusObj = data?.applicationsByStatus || {};
  const chartData = Object.entries(statusObj)
    .map(([name, value]) => ({ name, value }))
    .filter(item => item.value > 0);

  if (chartData.length === 0) {
    chartData.push({ name: 'No Applications', value: 1 });
  }

  const COLORS = ['#6366f1', '#8b5cf6', '#eab308', '#10b981', '#ef4444', '#6b7280', '#ec4899'];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-display font-bold mb-2">Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋</h1>
          <p className="text-primary-100 max-w-xl text-lg">
            {profileCompletion >= 80 
              ? "Your personalized AI career dashboard is updated. Let's conquer your career goals today!"
              : "Complete your profile to unlock accurate AI-powered job and internship recommendations."}
          </p>
          {profileCompletion < 80 && (
            <Link to="/profile" className="inline-block mt-4 px-5 py-2.5 bg-white text-primary-700 rounded-lg font-medium shadow-sm hover:bg-gray-50 transition-colors">
              Complete Profile ({profileCompletion}%)
            </Link>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Profile Completion', value: `${profileCompletion}%`, color: 'text-primary-600', sub: 'Calculated from details' },
          { label: 'Total Applications', value: data?.totalApplications || 0, color: 'text-blue-600', sub: 'In tracker' },
          { label: 'High Match Opportunities', value: data?.highMatchRecommendations || 0, color: 'text-success-600', sub: '>80% match score' },
          { label: 'Latest Resume Score', value: data?.resumeScore != null ? `${data.resumeScore}/100` : 'N/A', color: 'text-purple-600', sub: 'ATS-style estimate' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between hover:shadow-card-hover transition-shadow">
            <span className="text-gray-500 font-medium text-sm">{stat.label}</span>
            <div className="mt-2">
              <span className={`text-3xl font-display font-bold ${stat.color}`}>{stat.value}</span>
              <p className="text-xs text-gray-400 mt-1">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Top Recommendations */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-display font-bold text-gray-900 flex items-center gap-2">
                <Compass className="text-primary-500" size={20} />
                Top Recommended Opportunities
              </h2>
              <Link to="/opportunities" className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1">
                Explore All <ArrowRight size={16} />
              </Link>
            </div>
            
            {data?.topRecommendations?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.topRecommendations.slice(0, 4).map(rec => (
                  <OpportunityCard 
                    key={rec.opportunity?._id || rec._id} 
                    opportunity={rec.opportunity || rec} 
                    score={rec.matchScore} 
                  />
                ))}
              </div>
            ) : (
              <div className="text-center p-8 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-gray-500 mb-4">No AI recommendations generated yet.</p>
                <Link to="/opportunities" className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium shadow-soft">
                  Discover Opportunities
                </Link>
              </div>
            )}
          </div>

          {/* Skill Gaps Section */}
          {data?.skillGapSummary?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-display font-bold text-gray-900 mb-4 flex items-center gap-2">
                <AlertCircle className="text-amber-500" size={20} />
                Recommended Skills to Learn
              </h2>
              <p className="text-sm text-gray-500 mb-4">Top missing skills required across your recommended roles:</p>
              <div className="flex flex-wrap gap-2">
                {data.skillGapSummary.map(item => (
                  <div key={item.skill} className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium flex items-center gap-2">
                    <span>{item.skill}</span>
                    <span className="px-1.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-xs font-bold">{item.count} opps</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          {/* Upcoming Deadlines */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-display font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar className="text-accent-500" size={20} />
              Upcoming Application Deadlines
            </h2>
            <div className="space-y-3">
              {data?.upcomingDeadlines?.length > 0 ? (
                data.upcomingDeadlines.map(app => (
                  <DeadlineItem 
                    key={app._id}
                    title={app.opportunity?.title}
                    organization={app.opportunity?.organization}
                    deadline={app.opportunity?.deadline}
                    type={app.opportunity?.opportunityType || app.opportunity?.type}
                  />
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-6 bg-gray-50 rounded-xl">No deadlines in the next 14 days.</p>
              )}
            </div>
          </div>

          {/* Applications Status Breakdown Chart */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-display font-bold text-gray-900 mb-4">Application Pipeline</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3 mt-2 text-xs">
              {chartData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1.5 font-medium text-gray-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  {entry.name}: {entry.value}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
