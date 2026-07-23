import React from 'react';

const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-12 bg-white rounded-2xl border border-gray-200 border-dashed">
      <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-500 mb-6 shadow-sm">
        <Icon size={32} strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-display font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 max-w-sm mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
