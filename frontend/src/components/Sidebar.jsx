import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Briefcase, FileText, ClipboardList, CalendarDays, User, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

const SidebarItem = ({ icon: Icon, label, to, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 group ${
        isActive 
          ? 'bg-primary-50 text-primary-700' 
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
      }`
    }
  >
    {({ isActive }) => (
      <>
        <Icon 
          size={20} 
          className={isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600'} 
        />
        <span>{label}</span>
      </>
    )}
  </NavLink>
);

const Sidebar = ({ onNavClick }) => {
  const { user, isAdmin, logout } = useAuth();

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      <div className="p-6">
        <Logo />
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
        <SidebarItem icon={LayoutDashboard} label="Dashboard" to="/dashboard" onClick={onNavClick} />
        <SidebarItem icon={Briefcase} label="Opportunities" to="/opportunities" onClick={onNavClick} />
        <SidebarItem icon={ClipboardList} label="Applications" to="/applications" onClick={onNavClick} />
        <SidebarItem icon={FileText} label="Resume AI" to="/resume" onClick={onNavClick} />
        <SidebarItem icon={CalendarDays} label="Calendar" to="/calendar" onClick={onNavClick} />
        <SidebarItem icon={User} label="Profile" to="/profile" onClick={onNavClick} />
        
        {isAdmin && (
          <div className="pt-6 mt-6 border-t border-gray-100">
            <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Admin</p>
            <SidebarItem icon={Shield} label="Admin Panel" to="/admin" onClick={onNavClick} />
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-gray-50">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut size={20} />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
