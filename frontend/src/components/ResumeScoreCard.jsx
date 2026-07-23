import React from 'react';

const ResumeScoreCard = ({ label, score, interpretation }) => {
  let colorClass = 'text-gray-500';
  let bgClass = 'bg-gray-100';
  let strokeClass = 'stroke-gray-200';
  let pathClass = 'stroke-gray-500';

  if (score >= 80) {
    colorClass = 'text-success-600';
    bgClass = 'bg-success-50';
    strokeClass = 'stroke-success-100';
    pathClass = 'stroke-success-500';
  } else if (score >= 60) {
    colorClass = 'text-yellow-600';
    bgClass = 'bg-yellow-50';
    strokeClass = 'stroke-yellow-100';
    pathClass = 'stroke-yellow-500';
  } else if (score > 0) {
    colorClass = 'text-red-600';
    bgClass = 'bg-red-50';
    strokeClass = 'stroke-red-100';
    pathClass = 'stroke-red-500';
  }

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-2xl border border-gray-100 ${bgClass} shadow-sm text-center`}>
      <div className="relative w-24 h-24 mb-3">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={radius} className={`fill-none stroke-[6px] ${strokeClass}`} />
          <circle 
            cx="40" cy="40" r={radius} 
            className={`fill-none stroke-[6px] ${pathClass} transition-all duration-1000 ease-out`}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className={`text-2xl font-bold font-display ${colorClass}`}>{score}</span>
        </div>
      </div>
      <h4 className="text-sm font-semibold text-gray-900 mb-1">{label}</h4>
      <p className="text-xs text-gray-600 max-w-[120px] mx-auto leading-tight">{interpretation}</p>
    </div>
  );
};

export default ResumeScoreCard;
