import React from 'react';
import { Link } from 'react-router-dom';
import { Rocket } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 text-center">
      <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 mb-8 shadow-sm">
        <Rocket size={48} className="animate-pulse-soft" />
      </div>
      <h1 className="text-6xl font-display font-bold text-gray-900 mb-4">404</h1>
      <h2 className="text-2xl font-display font-bold text-gray-800 mb-4">Lost in Space</h2>
      <p className="text-gray-500 max-w-md mx-auto mb-8">
        We couldn't find the page you're looking for. The link might be broken, or the page may have been removed.
      </p>
      <Link 
        to="/" 
        className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-colors shadow-soft"
      >
        Return to Mission Control
      </Link>
    </div>
  );
};

export default NotFound;
