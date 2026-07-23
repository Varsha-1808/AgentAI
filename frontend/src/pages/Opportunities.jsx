import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
import { opportunitiesApi, recommendationsApi } from '../services/api';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import OpportunityCard from '../components/OpportunityCard';
import EmptyState from '../components/EmptyState';
import { Briefcase } from 'lucide-react';

const Opportunities = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [type, setType] = useState('');
  const [isRemote, setIsRemote] = useState(false);
  const [sortBy, setSortBy] = useState('match'); // 'match', 'deadline', 'recent'

  const fetchData = async () => {
    setLoading(true);
    try {
      const [oppRes, recRes] = await Promise.all([
        opportunitiesApi.getAll({ type, isRemote: isRemote ? true : undefined, search: searchTerm }),
        recommendationsApi.getAll().catch(() => ({ data: { data: [] } }))
      ]);
      setOpportunities(oppRes.data.data);
      setRecommendations(recRes.data.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search could be added, but for now we fetch on submit or blur
  useEffect(() => {
    fetchData();
  }, [type, isRemote]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  // Merge scores into opportunities for sorting
  const getScoredOpportunities = () => {
    const scoredList = opportunities.map(opp => {
      const oppId = opp._id || opp.id;
      const rec = recommendations.find(r => {
        const rOppId = r.opportunity?._id || r.opportunity?.id || r.opportunity;
        return rOppId === oppId;
      });
      const score = rec ? (rec.matchScore ?? rec.score) : null;
      return {
        ...opp,
        score
      };
    });

    return scoredList.sort((a, b) => {
      if (sortBy === 'match') {
        return (b.score || 0) - (a.score || 0);
      }
      if (sortBy === 'deadline') {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline) - new Date(b.deadline);
      }
      return new Date(b.createdAt || b.postedDate || 0) - new Date(a.createdAt || a.postedDate || 0);
    });
  };

  const displayList = getScoredOpportunities();

  return (
    <div className="animate-fade-in">
      <PageHeader 
        title="Discover Opportunities" 
        description="Find jobs, internships, and programs tailored to your profile."
      />

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by title, role, or company..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 outline-none"
          />
        </form>
        
        <div className="flex gap-4 overflow-x-auto pb-2 md:pb-0">
          <select 
            value={type} 
            onChange={(e) => setType(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-primary-500 bg-white min-w-[140px]"
          >
            <option value="">All Types</option>
            <option value="Job">Job</option>
            <option value="Internship">Internship</option>
            <option value="Scholarship">Scholarship</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Graduate Program">Graduate Program</option>
          </select>
          
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 bg-white cursor-pointer whitespace-nowrap">
            <input 
              type="checkbox" 
              checked={isRemote} 
              onChange={(e) => setIsRemote(e.target.checked)}
              className="w-4 h-4 text-primary-600 focus:ring-primary-500 rounded"
            />
            <span className="text-sm font-medium text-gray-700">Remote Only</span>
          </label>

          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-primary-500 bg-white min-w-[140px]"
          >
            <option value="match">Sort by Match</option>
            <option value="deadline">Sort by Deadline</option>
            <option value="recent">Sort by Newest</option>
          </select>
        </div>
      </div>

      <div className="mb-4 text-sm text-gray-500 font-medium">
        Showing {displayList.length} results
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : displayList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayList.map(opp => (
            <OpportunityCard key={opp._id} opportunity={opp} score={opp.score} />
          ))}
        </div>
      ) : (
        <EmptyState 
          icon={Briefcase}
          title="No opportunities found"
          description="Try adjusting your search or filters to see more results."
          action={
            <button 
              onClick={() => { setSearchTerm(''); setType(''); setIsRemote(false); fetchData(); }}
              className="px-4 py-2 bg-primary-50 text-primary-600 font-medium rounded-lg hover:bg-primary-100 transition-colors"
            >
              Clear Filters
            </button>
          }
        />
      )}
    </div>
  );
};

export default Opportunities;
