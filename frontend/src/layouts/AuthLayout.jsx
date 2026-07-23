import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const AuthLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left side - Branding/Illustration */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gray-900 overflow-hidden">
        {/* Abstract background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900 via-gray-900 to-accent-900"></div>
        <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary-400 via-transparent to-transparent"></div>
        <div className="absolute bottom-0 right-0 w-full h-full opacity-20 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-accent-400 via-transparent to-transparent"></div>
        
        {/* Floating elements */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-primary-500 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-pulse-soft"></div>
        <div className="absolute top-1/3 right-1/4 w-40 h-40 bg-accent-500 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-pulse-soft" style={{ animationDelay: '1s' }}></div>
        
        <div className="relative z-10 w-full h-full flex flex-col justify-center p-16 xl:p-24">
          <Logo size="lg" className="mb-12" />
          <h1 className="text-4xl xl:text-5xl font-display font-bold text-white leading-tight mb-6">
            Navigate Your Career with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-accent-400">AI-Powered</span> Guidance
          </h1>
          <p className="text-xl text-gray-300 max-w-lg leading-relaxed">
            Discover tailored opportunities, optimize your resume, and track your applications all in one smart platform.
          </p>
          
          <div className="mt-16 flex items-center gap-6">
            <div className="flex -space-x-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-gray-900 bg-gray-800 flex items-center justify-center overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
                </div>
              ))}
            </div>
            <div className="text-sm font-medium text-gray-400">
              Join <span className="text-white">10,000+</span> professionals
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Form area */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 w-full">
        <div className="mx-auto w-full max-w-sm lg:max-w-md">
          <div className="lg:hidden mb-10 flex justify-center">
            <Logo size="md" />
          </div>
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
