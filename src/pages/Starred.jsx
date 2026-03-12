import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, CheckSquare, Mail, Calendar, User, ArrowRight, MessageSquare } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const Starred = () => {
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'messages'
  const [starredTasks, setStarredTasks] = useState([]);
  const [starredMessages, setStarredMessages] = useState([]);

  useEffect(() => {
    const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
    const userName = userProfile.name;

    // Fetch tasks
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    setStarredTasks(tasks.filter(t => t.starred && (t.assignee?.name === userName || t.createdBy === userName)));

    // Fetch messages (emails)
    // For emails, we show starred ones where the user is either the sender OR one of the receivers.
    const emails = JSON.parse(localStorage.getItem('emails') || '[]');
    setStarredMessages(emails.filter(e => e.starred && (e.to?.some(u => u.name === userName) || e.from?.name === userName)));
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Starred Items</h1>
          <p className="text-text-muted">Manage your important tasks and messages in one place</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-navy-600/50 p-1 rounded-xl border border-navy-700 w-fit self-start md:self-auto">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'tasks'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-text-muted hover:text-text-bright'
              }`}
          >
            <CheckSquare className="w-4 h-4" />
            Starred Tasks
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'tasks' ? 'bg-blue-500 text-white' : 'bg-navy-700 text-text-muted'}`}>
              {starredTasks.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'messages'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-text-muted hover:text-text-bright'
              }`}
          >
            <Mail className="w-4 h-4" />
            Starred Messages
            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === 'messages' ? 'bg-blue-500 text-white' : 'bg-navy-700 text-text-muted'}`}>
              {starredMessages.length}
            </span>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="glass-panel rounded-2xl min-h-[500px]">
        {activeTab === 'tasks' ? (
          <div className="p-6">
            <h2 className="text-lg font-bold text-text-bright mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              Your Important Tasks
            </h2>

            {starredTasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {starredTasks.map((task) => (
                  <div key={task.id} className="group relative bg-navy-600/30 border border-navy-700/50 rounded-2xl p-5 hover:border-blue-500/50 transition-all hover:bg-navy-700/40">
                    <div className="flex flex-col h-full">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-navy-700 text-text-muted text-[10px] font-bold rounded-lg uppercase tracking-wider">{task.id}</span>
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' :
                            task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                              'bg-blue-500/10 text-blue-500'
                            }`}>
                            {task.priority}
                          </span>
                        </div>
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      </div>

                      <h3 className="text-text-bright font-bold text-lg mb-2 line-clamp-1">{task.title}</h3>
                      <p className="text-sm text-text-muted mb-6 flex-1 line-clamp-2">{task.description || 'No description provided.'}</p>

                      <div className="flex items-center justify-between pt-4 border-t border-navy-700/50">
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full ${task.assignee?.color || 'bg-navy-600'} flex items-center justify-center text-[10px] font-bold text-white uppercase`}>
                            {task.assignee?.avatar || '??'}
                          </div>
                          <span className="text-xs text-text-main font-medium">{task.assignee?.name || 'Unassigned'}</span>
                        </div>
                        <Link to={`/tasks/${task.id}`} className="p-2 bg-blue-600/10 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg transition-all">
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[300px] text-center opacity-60">
                <div className="w-16 h-16 bg-navy-600/50 rounded-full flex items-center justify-center mb-4">
                  <CheckSquare className="w-8 h-8 text-text-muted" />
                </div>
                <h3 className="text-text-bright font-bold text-xl mb-1">No Starred Tasks</h3>
                <p className="text-text-muted max-w-xs">Task you mark as favorite will appear here for quick access.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6">
            <h2 className="text-lg font-bold text-text-bright mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              Your Favorite Messages
            </h2>

            {starredMessages.length > 0 ? (
              <div className="divide-y divide-navy-700/50 bg-navy-900/20 rounded-2xl border border-navy-700/50">
                {starredMessages.map((msg) => (
                  <div key={msg.id} className="p-4 hover:bg-navy-700/30 transition-all flex items-start gap-4 first:rounded-t-2xl last:rounded-b-2xl">
                    <div className={`w-10 h-10 rounded-full ${msg.from?.color || 'bg-navy-600'} flex items-center justify-center text-white font-bold shadow-lg shadow-black/20`}>
                      {msg.from?.avatar || '??'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-text-bright font-bold">{msg.from?.name || 'Unknown'}</span>
                        <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest">{format(parseISO(msg.time), 'MMM dd, yyyy')}</span>
                      </div>
                      <h4 className="text-text-main font-semibold mb-1 truncate">{msg.subject}</h4>
                      <p className="text-xs text-text-muted line-clamp-1">{msg.preview}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <Link to="/mail/inbox" className="p-1.5 hover:bg-navy-600 rounded-lg transition-colors text-text-muted hover:text-blue-400">
                        <MessageSquare className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[300px] text-center opacity-60">
                <div className="w-16 h-16 bg-navy-600/50 rounded-full flex items-center justify-center mb-4">
                  <Mail className="w-8 h-8 text-text-muted" />
                </div>
                <h3 className="text-text-bright font-bold text-xl mb-1">No Starred Messages</h3>
                <p className="text-text-muted max-w-xs">Messages you star in your inbox will be archived here.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Starred;
