import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Calendar, ChevronRight } from 'lucide-react';
import { formatDeadline } from '../utils/dateUtils';
import { getScoreColor, getScoreBgColor } from '../utils/scoreUtils';

const OpportunityCard = ({ opportunity, score }) => {
  const { 
    _id, id, title, organization, location, isRemote, type, opportunityType,
    skills = [], deadline 
  } = opportunity;

  const displayId = _id || id;
  const displayType = opportunityType || type || 'Job';

  const typeColors = {
    Job: 'bg-blue-100 text-blue-800',
    Internship: 'bg-purple-100 text-purple-800',
    Scholarship: 'bg-emerald-100 text-emerald-800',
    Hackathon: 'bg-orange-100 text-orange-800',
    'Graduate Program': 'bg-indigo-100 text-indigo-800',
  };

  const deadlineInfo = formatDeadline(deadline);

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col h-full animate-slide-up relative overflow-hidden">
      {/* Decorative top border */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary-400 to-accent-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="flex flex-col">
            <span className={`inline-flex w-fit px-2.5 py-1 rounded-full text-xs font-semibold ${typeColors[displayType] || 'bg-gray-100 text-gray-800'} mb-3`}>
              {displayType}
            </span>
            <h3 className="text-lg font-display font-bold text-gray-900 leading-tight mb-1 group-hover:text-primary-600 transition-colors line-clamp-2">{title}</h3>
            <p className="text-sm font-medium text-gray-600">{organization}</p>
          </div>
          
          {score != null && (
            <div className={`flex-shrink-0 w-12 h-12 rounded-full flex flex-col items-center justify-center font-bold ${getScoreBgColor(score)} border-2 border-white shadow-sm ring-1 ring-gray-100`}>
              <span className="text-sm leading-none">{score}</span>
              <span className="text-[10px] uppercase opacity-80 leading-none mt-0.5">Fit</span>
            </div>
          )}
        </div>

        <div className="space-y-2 mb-5 flex-1">
          <div className="flex items-center text-sm text-gray-500 gap-2">
            <MapPin size={16} className="text-gray-400 shrink-0" />
            <span className="truncate">{location} {isRemote ? <span className="inline-block ml-1 px-1.5 py-0.5 rounded text-[10px] bg-green-50 text-green-700 font-medium">Remote</span> : null}</span>
          </div>
          <div className="flex items-center text-sm text-gray-500 gap-2">
            <Calendar size={16} className="text-gray-400 shrink-0" />
            <span className={`${deadlineInfo.color} font-medium`}>{deadlineInfo.text}</span>
          </div>
        </div>

        {skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5 mt-auto">
            {skills.slice(0, 3).map(skill => (
              <span key={skill} className="px-2 py-1 rounded-md bg-gray-50 border border-gray-100 text-xs text-gray-600 font-medium truncate max-w-[120px]">
                {skill}
              </span>
            ))}
            {skills.length > 3 && (
              <span className="px-2 py-1 rounded-md bg-gray-50 border border-gray-100 text-xs text-gray-500 font-medium">
                +{skills.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="pt-4 border-t border-gray-100 mt-auto">
          <Link 
            to={`/opportunities/${displayId}`}
            className="flex items-center justify-between w-full group/btn text-sm font-semibold text-gray-700 hover:text-primary-600 transition-colors"
          >
            View Details
            <div className="w-8 h-8 rounded-full bg-gray-50 group-hover/btn:bg-primary-50 flex items-center justify-center transition-colors">
              <ChevronRight size={18} className="group-hover/btn:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OpportunityCard;
