import React from 'react';
import { Rocket } from 'lucide-react';

export const LogoMark = ({ className = "w-8 h-8", iconClass = "text-white" }) => (
  <div className={`flex items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-accent-500 shadow-glow ${className}`}>
    <Rocket className={iconClass} strokeWidth={2.5} size={className.includes('w-12') ? 24 : 18} />
  </div>
);

export const Logo = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: { mark: 'w-6 h-6', text: 'text-lg', icon: 'text-white' },
    md: { mark: 'w-8 h-8', text: 'text-xl', icon: 'text-white' },
    lg: { mark: 'w-12 h-12', text: 'text-3xl', icon: 'text-white' },
  };

  const s = sizes[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className={s.mark} iconClass={s.icon} />
      <span className={`font-display font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 ${s.text}`}>
        CareerPilot<span className="text-primary-600">.ai</span>
      </span>
    </div>
  );
};

export default Logo;
