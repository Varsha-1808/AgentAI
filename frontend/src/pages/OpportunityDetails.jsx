import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { opportunitiesApi, recommendationsApi, applicationsApi } from '../services/api';
import { ArrowLeft, MapPin, Calendar, Building, Globe, ExternalLink, BookmarkPlus, CheckCircle2, XCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatDeadline } from '../utils/dateUtils';
import { getScoreBgColor } from '../utils/scoreUtils';
import toast from 'react-hot-toast';

const OpportunityDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [oppRes, recRes] = await Promise.all([
          opportunitiesApi.getById(id),
          recommendationsApi.getAll().catch(() => ({ data: { data: [] } }))
        ]);
        setData(oppRes.data.data);
        
        const recs = recRes.data.data || [];
        const matchingRec = recs.find(r => {
          const rId = r.opportunity?._id || r.opportunity?.id || r.opportunity;
          return rId === id;
        });
        if (matchingRec) setRecommendation(matchingRec);
      } catch (error) {
        toast.error('Failed to load opportunity details');
        navigate('/opportunities');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, navigate]);

  const handleSaveTrack = async () => {
    setSaving(true);
    try {
      await applicationsApi.create({ opportunityId: id, status: 'Saved' });
      toast.success('Added to your application tracker!');
      navigate('/applications');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save application');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage />;
  if (!data) return null;

  const deadlineInfo = formatDeadline(data.deadline);
  const displayType = data.opportunityType || data.type || 'Opportunity';
  const matchScore = recommendation ? (recommendation.matchScore ?? recommendation.score) : null;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Search
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
        {/* Header Section */}
        <div className="p-8 border-b border-gray-100">
          <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">{displayType}</span>
                {data.isRemote && <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">Remote</span>}
              </div>
              <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">{data.title}</h1>
              <div className="flex items-center gap-2 text-lg font-medium text-gray-600">
                <Building size={20} /> {data.organization}
              </div>
            </div>
            
            {matchScore != null && (
              <div className="flex flex-col items-center shrink-0">
                <div className={`w-20 h-20 rounded-full flex flex-col items-center justify-center font-display font-bold text-2xl ${getScoreBgColor(matchScore)} shadow-sm border-4 border-white ring-1 ring-gray-100 mb-2`}>
                  {matchScore}
                </div>
                <span className="text-xs font-bold uppercase text-gray-500 tracking-wider">Match Score</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm text-gray-400"><MapPin size={18} /></div>
              <div>
                <div className="text-xs font-medium text-gray-500">Location</div>
                <div className="font-medium text-gray-900">{data.location}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`p-2 bg-white rounded-lg shadow-sm ${deadlineInfo.color}`}><Calendar size={18} /></div>
              <div>
                <div className="text-xs font-medium text-gray-500">Deadline</div>
                <div className={`font-medium ${deadlineInfo.color}`}>{deadlineInfo.text}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-lg shadow-sm text-gray-400"><Globe size={18} /></div>
              <div>
                <div className="text-xs font-medium text-gray-500">Apply By</div>
                <div className="font-medium text-gray-900">{data.applicationUrl ? 'External Link' : 'Direct Application'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <section>
                <h3 className="text-xl font-display font-bold text-gray-900 mb-4">Description</h3>
                <div className="text-gray-600 leading-relaxed whitespace-pre-wrap">{data.description}</div>
              </section>

              {data.requirements?.length > 0 && (
                <section>
                  <h3 className="text-xl font-display font-bold text-gray-900 mb-4">Requirements</h3>
                  <ul className="list-disc pl-5 space-y-2 text-gray-600">
                    {data.requirements.map((req, i) => (
                      <li key={i} className="pl-1">{req}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <div className="space-y-8">
              {/* Sidebar Info */}
              <div className="p-5 rounded-xl border border-gray-200 bg-gray-50">
                <h4 className="font-bold text-gray-900 mb-4">Quick Facts</h4>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-medium text-gray-500 mb-1">Required Skills</div>
                    <div className="flex flex-wrap gap-2">
                      {data.skills?.map(skill => (
                        <span key={skill} className="px-2 py-1 bg-white border border-gray-200 rounded text-xs font-medium text-gray-700">{skill}</span>
                      ))}
                    </div>
                  </div>
                  {data.experienceLevel && (
                    <div>
                      <div className="text-sm font-medium text-gray-500 mb-1">Experience Level</div>
                      <div className="font-medium text-gray-900">{data.experienceLevel}</div>
                    </div>
                  )}
                  {(data.salaryMin != null || data.salaryMax != null || data.salaryRange) && (
                    <div>
                      <div className="text-sm font-medium text-gray-500 mb-1">Compensation</div>
                      <div className="font-medium text-gray-900">
                        {data.salaryRange || `${data.currency || 'USD'} ${data.salaryMin?.toLocaleString() || 0} - ${data.salaryMax?.toLocaleString() || 'N/A'}`}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {data.applicationUrl && (
                  <a 
                    href={data.applicationUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors shadow-soft"
                  >
                    Apply Externally <ExternalLink size={18} />
                  </a>
                )}
                <button 
                  onClick={handleSaveTrack}
                  disabled={saving}
                  className="w-full py-3 px-4 flex items-center justify-center gap-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-medium rounded-xl transition-colors disabled:opacity-50"
                >
                  <BookmarkPlus size={18} /> Save to Tracker
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Match Explanation */}
      {recommendation && (
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl border border-indigo-100 p-8">
          <h3 className="text-xl font-display font-bold text-gray-900 mb-6 flex items-center gap-2">
            <span className="text-2xl">✨</span> Career Agent Match Analysis
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white/60 p-4 rounded-xl border border-white">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <CheckCircle2 className="text-success-500" size={18} /> Matching Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {recommendation.matchingSkills?.length > 0 ? (
                  recommendation.matchingSkills.map(s => (
                    <span key={s} className="px-2 py-1 bg-success-50 text-success-700 text-xs font-medium rounded border border-success-200">{s}</span>
                  ))
                ) : <span className="text-sm text-gray-500">None found</span>}
              </div>
            </div>
            
            <div className="bg-white/60 p-4 rounded-xl border border-white">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <XCircle className="text-red-500" size={18} /> Missing Skills
              </h4>
              <div className="flex flex-wrap gap-2">
                {recommendation.missingSkills?.length > 0 ? (
                  recommendation.missingSkills.map(s => (
                    <span key={s} className="px-2 py-1 bg-red-50 text-red-700 text-xs font-medium rounded border border-red-200">{s}</span>
                  ))
                ) : <span className="text-sm text-gray-500">None found</span>}
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 p-5 rounded-xl border border-white">
            <h4 className="font-semibold text-gray-900 mb-2">Recommendation Reasons:</h4>
            {Array.isArray(recommendation.reasons) ? (
              <ul className="space-y-1.5">
                {recommendation.reasons.map((r, idx) => (
                  <li key={idx} className="text-gray-700 font-medium text-sm flex items-start gap-2">
                    <span className="text-primary-600">•</span> {r}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-700 italic">"{recommendation.reasons}"</p>
            )}

            {recommendation.nextSteps?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h4 className="font-semibold text-gray-900 mb-2">Actionable Next Steps:</h4>
                <ul className="space-y-1">
                  {recommendation.nextSteps.map((step, idx) => (
                    <li key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary-100 text-primary-700 text-xs flex items-center justify-center font-bold">{idx + 1}</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunityDetails;
