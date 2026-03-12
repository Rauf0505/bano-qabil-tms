import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import CreateTask from './pages/CreateTask';
import MyTasks from './pages/MyTasks';
import AllTasks from './pages/AllTasks';
import TaskDetail from './pages/TaskDetail';
import MailInbox from './pages/MailInbox';
import MailComposePage from './pages/MailComposePage';
import Starred from './pages/Starred';
import Calendar from './pages/Calendar';
import Teams from './pages/Teams';
import Suggestions from './pages/Suggestions';
import Reports from './pages/Reports';
import ActivityLog from './pages/ActivityLog';
import SettingsPage from './pages/Settings';
import Login from './pages/auth/Login';

const AuthRoute = () => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
  const teamMembers = JSON.parse(localStorage.getItem('team_members') || '[]');

  // Find the current user in the master list to get their latest status
  const currentUser = teamMembers.find(m => m.email === userProfile.email);
  const isActive = currentUser ? currentUser.status === 'active' : true; // Default to true if not found (e.g. initial admin)

  if (isAuthenticated && !isActive) {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user_profile');
    return <Navigate to="/login" replace />;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

const RoleRoute = ({ allowedRoles }) => {
  const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
  const role = userProfile.role || 'Guest';

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

function App() {
  useEffect(() => {
    // One-time cleanup to instantly permanently delete lingering dummy tasks from earlier instances
    const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const dummyTaskIds = ['TSK-001', 'TSK-002', 'TSK-003', 'TSK-004'];

    const cleanedTasks = storedTasks.filter(task => {
      const isDummy = dummyTaskIds.includes(task.id) && (
        task.title === 'Redesign Landing Page' ||
        task.title === 'Mobile App API Fixes' ||
        task.title === 'Database Migration' ||
        task.title === 'User Authentication Flow'
      );
      return !isDummy;
    });

    if (cleanedTasks.length !== storedTasks.length) {
      localStorage.setItem('tasks', JSON.stringify(cleanedTasks));
    }

    // One-time cleanup for dummy emails
    const storedEmails = JSON.parse(localStorage.getItem('emails') || '[]');
    const dummyEmailSubjects = [
      'Task Update: Landing Page Redesign',
      'API Documentation Request',
      'Weekly Team Meeting Notes',
      'Bug Report: Login Issue',
      'System Notification: New Feature Available'
    ];

    const cleanedEmails = storedEmails.filter(email => {
      return !dummyEmailSubjects.includes(email.subject);
    });

    if (cleanedEmails.length !== storedEmails.length) {
      localStorage.setItem('emails', JSON.stringify(cleanedEmails));
    }

    // Initialize requested mock accounts
    const MOCK_USERS = [
      { id: 1, role: 'Admin', name: 'Admin One', email: 'admin1@gmail.com', password: 'password123', color: 'bg-emerald-500', avatar: 'A1', status: 'active', photo: '/avatars/admin.png' },
      { id: 2, role: 'Admin', name: 'Admin Two', email: 'admin2@gmail.com', password: 'password123', color: 'bg-emerald-600', avatar: 'A2', status: 'active', photo: '/avatars/admin.png' },
      { id: 3, role: 'Trainer', name: 'Trainer One', email: 'trainer1@gmail.com', password: 'password123', color: 'bg-orange-500', avatar: 'T1', status: 'active', photo: '/avatars/trainer.png' },
      { id: 4, role: 'Trainer', name: 'Trainer Two', email: 'trainer2@gmail.com', password: 'password123', color: 'bg-orange-600', avatar: 'T2', status: 'active', photo: '/avatars/trainer.png' },
      { id: 5, role: 'Staff', name: 'Staff One', email: 'staff1@gmail.com', password: 'password123', color: 'bg-blue-500', avatar: 'S1', status: 'active', photo: '/avatars/staff.png' },
      { id: 6, role: 'Staff', name: 'Staff Two', email: 'staff2@gmail.com', password: 'password123', color: 'bg-blue-600', avatar: 'S2', status: 'active', photo: '/avatars/staff.png' },
      { id: 7, role: 'Guest', name: 'Guest One', email: 'guest1@gmail.com', password: 'password123', color: 'bg-slate-500', avatar: 'G1', status: 'active', photo: '/avatars/guest.png' },
      { id: 8, role: 'Guest', name: 'Guest Two', email: 'guest2@gmail.com', password: 'password123', color: 'bg-slate-600', avatar: 'G2', status: 'inactive', photo: '/avatars/guest.png' },
    ];

    // Resetting admins password to defaults and role to 'Admin'
    // To ensure the update takes effect immediately, we'll overwrite existing members if they contain 'SuperAdmin', missing status, or missing photo
    // Intelligent migration: Ensure all members have necessary properties without clearing user changes
    const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');

    if (storedMembers.length === 0) {
      localStorage.setItem('team_members', JSON.stringify(MOCK_USERS));
    } else {
      let needsUpdate = false;
      const upgradedMembers = storedMembers.map(m => {
        const mockMatch = MOCK_USERS.find(mu => mu.email === m.email);
        let updated = { ...m };

        // Fix role name inconsistencies
        if (m.role === 'SuperAdmin') {
          updated.role = 'Admin';
          needsUpdate = true;
        }

        // Apply missing status
        if (!m.status && mockMatch) {
          updated.status = mockMatch.status;
          needsUpdate = true;
        } else if (!m.status) {
          updated.status = 'active';
          needsUpdate = true;
        }

        // Apply missing photo
        if (!m.photo && mockMatch) {
          updated.photo = mockMatch.photo;
          needsUpdate = true;
        } else if (!m.photo) {
          updated.photo = '/avatars/guest.png';
          needsUpdate = true;
        }

        return updated;
      });

      if (needsUpdate) {
        localStorage.setItem('team_members', JSON.stringify(upgradedMembers));
      }
    }

    // Refresh current user profile from the master list to stay in sync
    const currentProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
    if (currentProfile.email) {
      const refreshedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
      const updatedMe = refreshedMembers.find(m => m.email === currentProfile.email);
      if (updatedMe) {
        localStorage.setItem('user_profile', JSON.stringify({ ...currentProfile, ...updatedMe }));
      }
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<AuthRoute />}>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />

            {/* Task Routes */}
            <Route path="tasks/create" element={<CreateTask />} />
            <Route path="tasks/my-tasks" element={<MyTasks />} />
            <Route path="tasks/assigned" element={<MyTasks />} />
            <Route path="tasks/:id" element={<TaskDetail />} />

            {/* Mail Routes */}
            <Route path="mail/inbox" element={<MailInbox />} />
            <Route path="mail/compose" element={<MailComposePage />} />

            {/* General Routes */}
            <Route path="calendar" element={<Calendar />} />
            <Route path="starred" element={<Starred />} />

            {/* Suggestions Route - Accessible by all roles */}
            <Route element={<RoleRoute allowedRoles={['Admin', 'Trainer', 'Staff', 'Guest']} />}>
              <Route path="suggestions" element={<Suggestions />} />
            </Route>

            {/* Admin only routes */}
            <Route element={<RoleRoute allowedRoles={['Admin']} />}>
              <Route path="tasks/all" element={<AllTasks />} />
              <Route path="teams/*" element={<Teams />} />
              <Route path="reports" element={<Reports />} />
              <Route path="activity-log" element={<ActivityLog />} />
            </Route>

            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
