export const getScoreColor = (score) => {
  if (score == null) return 'text-gray-400';
  if (score >= 80) return 'text-success-600';
  if (score >= 60) return 'text-yellow-500';
  return 'text-red-500';
};

export const getScoreBgColor = (score) => {
  if (score == null) return 'bg-gray-100 text-gray-800';
  if (score >= 80) return 'bg-success-100 text-success-800';
  if (score >= 60) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
};

export const getScoreLabel = (score) => {
  if (score == null) return 'Not Scored';
  if (score >= 90) return 'Excellent Match';
  if (score >= 80) return 'Strong Match';
  if (score >= 60) return 'Good Match';
  if (score >= 40) return 'Fair Match';
  return 'Poor Match';
};

export const getMatchColor = (score) => {
  if (score >= 80) return 'bg-success-500';
  if (score >= 60) return 'bg-yellow-500';
  return 'bg-red-500';
};

export const getStatusColor = (status) => {
  const colors = {
    'Saved': 'bg-gray-100 text-gray-800 border-gray-200',
    'Applied': 'bg-blue-100 text-blue-800 border-blue-200',
    'Under Review': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'Shortlisted': 'bg-cyan-100 text-cyan-800 border-cyan-200',
    'Assessment': 'bg-purple-100 text-purple-800 border-purple-200',
    'Interview': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Accepted': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Offer': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Rejected': 'bg-red-100 text-red-800 border-red-200',
    'Withdrawn': 'bg-gray-100 text-gray-600 border-gray-200',
  };
  return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
};
