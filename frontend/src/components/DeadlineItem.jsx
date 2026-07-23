import React from 'react';
import { Calendar, Building, Briefcase } from 'lucide-react';
import { formatDeadline } from '../utils/dateUtils';

const DeadlineItem = ({ deadline, title, organization, type }) => {
  const deadlineInfo = formatDeadline(deadline);

  const getUrgencyBg = (urgency) => {
    switch (urgency) {
      case 'high': return 'bg-red-50 border-red-100';
      case 'medium': return 'bg-yellow-50 border-yellow-100';
      case 'low': return 'bg-green-50 border-green-100';
      default: return 'bg-gray-50 border-gray-100';
    }
  };

  return (
    <div className={`flex items-start gap-4 p-4 rounded-xl border ${getUrgencyBg(deadlineInfo.urgency)} transition-colors`}>
      <div className={`p-2 rounded-lg bg-white shadow-sm shrink-0 ${deadlineInfo.color}`}>
        <Calendar size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
          <h4 className="font-semibold text-gray-900 truncate">{title}</h4>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-white shadow-sm whitespace-nowrap ${deadlineInfo.color}`}>
            {deadlineInfo.text}
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <div className="flex items-center gap-1 truncate">
            <Building size={14} className="shrink-0 text-gray-400" />
            <span className="truncate">{organization}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Briefcase size={14} className="text-gray-400" />
            <span>{type}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeadlineItem;
