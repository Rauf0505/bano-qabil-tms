import { Activity, User, CheckSquare, Mail, Settings, Plus, Edit2, Trash2, Send } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const MOCK_ACTIVITIES = [
  { id: 1, type: 'task_created', user: 'Admin User', action: 'created task', target: 'Redesign Landing Page', time: '2026-02-28T10:30:00', icon: Plus, color: 'bg-blue-500' },
  { id: 2, type: 'task_updated', user: 'Sarah M.', action: 'updated status of', target: 'Mobile App API Fixes', time: '2026-02-28T09:45:00', icon: Edit2, color: 'bg-orange-500' },
  { id: 3, type: 'task_completed', user: 'David L.', action: 'completed', target: 'User Authentication Flow', time: '2026-02-27T16:20:00', icon: CheckSquare, color: 'bg-emerald-500' },
  { id: 4, type: 'mail_sent', user: 'Rana K.', action: 'sent email to', target: 'john@banoqabil.com', time: '2026-02-27T14:15:00', icon: Send, color: 'bg-purple-500' },
  { id: 5, type: 'user_added', user: 'Admin User', action: 'added new team member', target: 'Mike T.', time: '2026-02-26T11:00:00', icon: User, color: 'bg-cyan-500' },
  { id: 6, type: 'settings_changed', user: 'Admin User', action: 'updated system settings', target: 'Notification Preferences', time: '2026-02-25T15:30:00', icon: Settings, color: 'bg-slate-500' },
  { id: 7, type: 'task_deleted', user: 'Admin User', action: 'deleted task', target: 'Old Project Archive', time: '2026-02-24T10:00:00', icon: Trash2, color: 'bg-red-500' },
];

import { useState, useEffect } from 'react';

const ActivityLog = () => {
  const [members, setMembers] = useState(() => JSON.parse(localStorage.getItem('team_members') || '[]'));

  useEffect(() => {
    const handleStorage = () => {
      setMembers(JSON.parse(localStorage.getItem('team_members') || '[]'));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const groupedActivities = MOCK_ACTIVITIES.reduce((acc, activity) => {
    const date = format(parseISO(activity.time), 'yyyy-MM-dd');
    if (!acc[date]) acc[date] = [];
    acc[date].push(activity);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Activity Log</h1>
          <p className="text-text-muted">Track all system activities</p>
        </div>
      </div>

      <div className="glass-panel rounded-xl p-6">
        <div className="space-y-8">
          {Object.entries(groupedActivities).map(([date, activities]) => (
            <div key={date}>
              <h3 className="text-sm font-semibold text-text-muted uppercase mb-4">
                {format(parseISO(date), 'MMMM d, yyyy')}
              </h3>
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4">
                    <div className={`w-8 h-8 rounded-lg ${activity.color} flex items-center justify-center flex-shrink-0`}>
                      <activity.icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full overflow-hidden bg-navy-700 flex items-center justify-center text-[8px] font-bold text-white border border-white/10">
                          {(() => {
                            const actor = members.find(m => m.name === activity.user);
                            return actor?.photo ? (
                              <img src={actor.photo} alt={actor.name} className="w-full h-full object-cover" />
                            ) : (
                              activity.user.substring(0, 2).toUpperCase()
                            );
                          })()}
                        </div>
                        <p className="text-text-main">
                          <span className="font-semibold text-text-bright">{activity.user}</span>
                          {' '}{activity.action}{' '}
                          <span className="font-medium text-blue-500">{activity.target}</span>
                        </p>
                      </div>
                      <p className="text-xs text-text-muted mt-1">
                        {format(parseISO(activity.time), 'h:mm a')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ActivityLog;
