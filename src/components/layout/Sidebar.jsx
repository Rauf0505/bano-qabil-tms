import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Mail,
  Star,
  Calendar,
  Users,
  Settings,
  ChevronDown,
  Plus,
  Inbox,
  Send,
  Lightbulb
} from 'lucide-react';

import logo from '../../assets/logo.png';

const Sidebar = () => {
  const [expandedMenus, setExpandedMenus] = useState({
    tasks: true,
    mail: false,
    teams: false
  });

  const [userProfile, setUserProfile] = useState(() => {
    return JSON.parse(localStorage.getItem('user_profile') || '{"role": "Admin"}');
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setUserProfile(JSON.parse(localStorage.getItem('user_profile') || '{"role": "Admin"}'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const isAdmin = userProfile.role === 'Admin';

  const toggleMenu = (menu) => {
    setExpandedMenus(prev => ({
      tasks: menu === 'tasks' ? !prev.tasks : false,
      mail: menu === 'mail' ? !prev.mail : false,
      teams: menu === 'teams' ? !prev.teams : false,
    }));
  };

  const navLinkClass = ({ isActive }) =>
    `nav-item ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`;

  return (
    <aside className="w-64 flex-shrink-0 bg-navy-800 border-r border-border-main flex flex-col">
      {/* Logo Section */}
      <div className="h-16 flex items-center justify-center gap-2.5 border-b border-white/5">
        <div className="p-1 bg-white border border-white/10 rounded-lg shadow-md hover:scale-105 transition-transform duration-300">
          <img className="w-8 h-8 object-contain" src={logo} alt="Bano Qabil Logo" />
        </div>
        <h1 className="text-lg font-extrabold tracking-tight text-text-bright">
          Bano Qabil <span className="text-blue-500 font-bold block text-[10px] -mt-1 tracking-widest uppercase opacity-80">TMS</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-3 overflow-y-auto">
        {/* Dashboard */}
        <div className="space-y-1">
          <NavLink to="/" className={navLinkClass} end>
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </NavLink>
        </div>

        {/* Workspaces */}
        <div>
          <p className="px-4 text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
            Workspaces
          </p>
          <div className="space-y-1">
            {/* Tasks Dropdown */}
            <div>
              <button
                onClick={() => toggleMenu('tasks')}
                className="w-full flex items-center justify-between px-4 py-2 hover:bg-navy-700 rounded-lg transition-colors group text-text-muted hover:text-text-bright"
              >
                <div className="flex items-center gap-3">
                  <CheckSquare className="w-5 h-5" />
                  <span>Tasks</span>
                </div>
                <ChevronDown className={`w-4 h-4 transition-transform ${expandedMenus.tasks ? 'rotate-180' : ''}`} />
              </button>

              <div className={`grid transition-all duration-300 ease-in-out ${expandedMenus.tasks ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <div className="ml-4 mt-1 space-y-1 border-l border-navy-700 pl-4">
                    {userProfile.role !== 'Guest' && (
                      <NavLink to="/tasks/create" className={navLinkClass}>
                        <Plus className="w-4 h-4" />
                        <span>Create Task</span>
                      </NavLink>
                    )}
                    <NavLink to="/tasks/my-tasks" className={navLinkClass}>
                      <CheckSquare className="w-4 h-4" />
                      <span>My Tasks</span>
                    </NavLink>
                    {!isAdmin && userProfile.role !== 'Guest' && (
                      <NavLink to="/tasks/assigned" className={navLinkClass}>
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Assigned Tasks</span>
                      </NavLink>
                    )}
                    {isAdmin && (
                      <NavLink to="/tasks/all" className={navLinkClass}>
                        <LayoutDashboard className="w-4 h-4" />
                        <span>All Tasks</span>
                      </NavLink>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Mail Dropdown */}
            <div>
              <button
                onClick={() => toggleMenu('mail')}
                className="w-full flex items-center justify-between px-4 py-2 hover:bg-navy-700 rounded-lg transition-colors group text-text-muted hover:text-text-bright"
              >
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5" />
                  <span>Mail</span>
                </div>
                <div className="flex items-center gap-2">
                  <ChevronDown className={`w-4 h-4 transition-transform ${expandedMenus.mail ? 'rotate-180' : ''}`} />
                </div>
              </button>

              <div className={`grid transition-all duration-300 ease-in-out ${expandedMenus.mail ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <div className="ml-4 mt-1 space-y-1 border-l border-navy-700 pl-4">
                    <NavLink to="/mail/compose" className={navLinkClass}>
                      <Send className="w-4 h-4" />
                      <span>Compose</span>
                    </NavLink>
                    <NavLink to="/mail/inbox" className={navLinkClass}>
                      <Inbox className="w-4 h-4" />
                      <span>Inbox</span>
                    </NavLink>
                  </div>
                </div>
              </div>
            </div>

            <NavLink to="/starred" className={navLinkClass}>
              <Star className="w-5 h-5" />
              <span>Starred</span>
            </NavLink>

            <NavLink to="/calendar" className={navLinkClass}>
              <Calendar className="w-5 h-5" />
              <span>Calendar</span>
            </NavLink>

            {/* Teams Dropdown */}
            {isAdmin && (
              <div>
                <button
                  onClick={() => toggleMenu('teams')}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-navy-700 rounded-lg transition-colors group text-text-muted hover:text-text-bright"
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5" />
                    <span>Teams</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 transition-transform ${expandedMenus.teams ? 'rotate-180' : ''}`} />
                </button>

                <div className={`grid transition-all duration-300 ease-in-out ${expandedMenus.teams ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className="ml-4 mt-1 space-y-1 border-l border-navy-700 pl-4">
                      <NavLink to="/teams/new" className={navLinkClass}>
                        <Plus className="w-4 h-4" />
                        <span>New Team</span>
                      </NavLink>
                      <NavLink to="/teams/roles" className={navLinkClass}>
                        <Users className="w-4 h-4" />
                        <span>New Role</span>
                      </NavLink>
                      <NavLink to="/teams/existing" className={navLinkClass}>
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Existing Teams</span>
                      </NavLink>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* System Section */}
        <div>
          <p className="px-4 text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
            System
          </p>
          <div className="space-y-1">
            <NavLink to="/suggestions" className={navLinkClass}>
              <Lightbulb className="w-5 h-5" />
              <span>Suggestions</span>
            </NavLink>
            {isAdmin && (
              <>
                <NavLink to="/reports" className={navLinkClass}>
                  <LayoutDashboard className="w-5 h-5" />
                  <span>Reports</span>
                </NavLink>
                <NavLink to="/activity-log" className={navLinkClass}>
                  <LayoutDashboard className="w-5 h-5" />
                  <span>Activity Log</span>
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="px-4 py-4 border-t border-border-main">
        <NavLink to="/settings" className={navLinkClass}>
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
