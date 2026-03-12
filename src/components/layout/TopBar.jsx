import { useState, useEffect, useRef } from 'react';
import { Search, Bell, Sun, Moon, Settings, LogOut } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { Link } from 'react-router-dom';

const TopBar = () => {
  const { isDark, toggleTheme } = useTheme();
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('user_profile');
    if (saved) return JSON.parse(saved);
    return { name: 'Admin User', role: 'Admin', photo: null };
  });

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('user_profile');
      if (saved) setProfile(JSON.parse(saved));
    };

    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="h-20 pb-2 pt-2 flex items-center justify-between px-8 bg-transparent border-b border-border-main sticky top-0 z-10 backdrop-blur-sm">
      <div className="relative w-96">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
          <Search className="w-5 h-5 text-text-muted" />
        </span>
        <input
          className="w-full bg-navy-600 border border-navy-700 rounded-lg py-2 pl-10 pr-4 text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-text-muted"
          placeholder="Search tasks, projects, or team members..."
          type="text"
        />
      </div>

      <div className="flex items-center gap-6">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-text-muted hover:text-text-bright hover:bg-navy-700 transition-all feature-btn"
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-blue-600" />}
        </button>

        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg text-text-muted hover:text-text-bright hover:bg-navy-700 transition-all feature-btn"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-navy-900"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-navy-800 border border-navy-700 rounded-xl shadow-xl z-50 overflow-hidden transform transition-all">
              <div className="p-4 border-b border-navy-700 flex justify-between items-center bg-navy-800/50">
                <h3 className="text-sm font-bold text-text-bright">Notifications</h3>
                <span className="text-[10px] text-blue-500 font-bold cursor-pointer hover:underline">Mark all read</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                <div className="p-4 border-b border-navy-700/50 hover:bg-navy-700/50 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-sm font-bold text-text-bright group-hover:text-blue-400 transition-colors">New feature update</p>
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed">Check out the new calendar features!</p>
                  <p className="text-[10px] text-text-muted mt-2 font-semibold">Just now</p>
                </div>
                <div className="p-4 hover:bg-navy-700/50 transition-colors cursor-pointer group">
                  <p className="text-sm font-bold text-text-bright group-hover:text-blue-400 transition-colors">System Alert</p>
                  <p className="text-xs text-text-muted mt-1 leading-relaxed">Routine maintenance scheduled for tomorrow.</p>
                  <p className="text-[10px] text-text-muted mt-2 font-semibold">2 hours ago</p>
                </div>
              </div>
              <div className="p-3 border-t border-navy-700 text-center bg-navy-800/50 hover:bg-navy-700/30 transition-colors cursor-pointer">
                <span className="text-xs text-blue-500 font-bold">View All Notifications</span>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setShowProfile(!showProfile)}
          >
            <div className="text-right">
              <p className="text-sm font-semibold text-text-bright group-hover:text-blue-400 transition-colors">{profile.name}</p>
              <p className="text-[10px] text-text-muted uppercase font-bold">{profile.role}</p>
            </div>
            <div className="w-10 h-10 rounded-full border border-blue-500/30 overflow-hidden bg-blue-600/10 flex items-center justify-center text-blue-500 shadow-lg relative hover:border-blue-500/60 transition-all">
              {profile.photo ? (
                <img src={profile.photo} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="text-xs font-bold">{profile.name.substring(0, 2).toUpperCase()}</div>
              )}
            </div>
          </div>

          {showProfile && (
            <div className="absolute right-0 mt-3 w-60 bg-navy-800 border border-navy-700 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-4 border-b border-navy-700 bg-navy-800/50 flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full border-2 border-blue-500/30 overflow-hidden bg-blue-600/10 flex items-center justify-center text-blue-500 mb-2">
                  {profile.photo ? (
                    <img src={profile.photo} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-base font-bold">{profile.name.substring(0, 2).toUpperCase()}</div>
                  )}
                </div>
                <p className="text-sm font-bold text-text-bright">{profile.name}</p>
                <p className="text-xs text-text-muted mt-0.5">{profile.role}</p>
              </div>
              <div className="p-2 space-y-1">
                <Link
                  to="/settings"
                  onClick={() => setShowProfile(false)}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-text-main hover:bg-navy-700/50 hover:text-text-bright rounded-lg transition-colors group/item"
                >
                  <Settings className="w-4 h-4 text-text-muted group-hover/item:text-text-bright transition-colors" />
                  Settings
                </Link>
                <button
                  onClick={() => {
                    localStorage.removeItem('isAuthenticated');
                    localStorage.removeItem('user_profile');
                    window.location.href = '/login';
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors group/btn"
                >
                  <LogOut className="w-4 h-4 text-red-500/70 group-hover/btn:text-red-400 transition-colors" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
