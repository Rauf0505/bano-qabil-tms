import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, User, Flag, Clock, CheckSquare, Edit2, AlertCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import CustomSelect from '../components/common/CustomSelect';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'rejected', label: 'Rejected' }
];

const TaskDetail = () => {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [userProfile, setUserProfile] = useState(() => {
    return JSON.parse(localStorage.getItem('user_profile') || '{"role": "Guest"}');
  });

  useEffect(() => {
    const loadData = () => {
      const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      const foundTask = tasks.find(t => t.id === id);
      setTask(foundTask);
      const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
      setMembers(storedMembers);
      setUserProfile(JSON.parse(localStorage.getItem('user_profile') || '{"role": "Guest"}'));
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, [id]);

  const [members, setMembers] = useState([]);

  const updateStatus = (status) => {
    const isAdmin = userProfile.role === 'Admin';
    if (!isAdmin && task.createdBy !== userProfile.name) {
      alert('You can only change the status of tasks you have created.');
      return;
    }

    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = tasks.map(t => t.id === id ? { ...t, status } : t);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    setTask({ ...task, status });
    window.dispatchEvent(new Event('storage'));
  };

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-[60vh]">
        <AlertCircle className="w-16 h-16 text-red-500 mb-6 opacity-80" />
        <h2 className="text-2xl font-bold text-text-bright mb-2">Task Not Found</h2>
        <p className="text-text-muted mb-8 max-w-sm">The task you're looking for doesn't exist, has been deleted, or is no longer available.</p>
        <Link to="/tasks/my-tasks" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors">
          Return to My Tasks
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/tasks/my-tasks" className="p-2 bg-navy-600 border border-navy-700 rounded-lg hover:bg-navy-700 transition-colors">
          <ArrowLeft className="w-5 h-5 text-text-muted" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text-bright">{task.title}</h1>
            <span className="px-2 py-0.5 bg-navy-700 text-text-muted text-xs rounded-full">{task.id}</span>
          </div>
          <p className="text-text-muted">Task Details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="glass-panel rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-bright mb-4">Description</h2>
            <p className="text-text-main leading-relaxed">{task.description}</p>
          </div>

          {/* Subtasks */}
          <div className="glass-panel rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-text-bright">Subtasks</h2>
              <span className="text-sm text-text-muted">
                {(task.subtasks || []).filter(st => st.status === 'done').length}/{(task.subtasks || []).length} completed
              </span>
            </div>
            {(task.subtasks && task.subtasks.length > 0) ? (
              <div className="space-y-3">
                {task.subtasks.map((subtask) => (
                  <div key={subtask.id} className="flex items-center gap-3 p-3 bg-navy-600/30 rounded-lg">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${subtask.status === 'done' ? 'bg-emerald-500 border-emerald-500' :
                      subtask.status === 'in-progress' ? 'border-blue-500' :
                        'border-navy-700'
                      }`}>
                      {subtask.status === 'done' && <CheckSquare className="w-3 h-3 text-white" />}
                    </div>
                    <span className={`flex-1 ${subtask.status === 'done' ? 'text-text-muted line-through' : 'text-text-bright'
                      }`}>{subtask.title}</span>
                    <span className="text-sm text-text-muted">{subtask.assignee?.name || subtask.assignee}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-muted text-sm italic py-2">No subtasks created for this task.</p>
            )}
          </div>

          {/* Attachments */}
          <div className="glass-panel rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-bright mb-4">Attachments</h2>
            {(task.attachments && task.attachments.length > 0) ? (
              <div className="space-y-2">
                {task.attachments.map((file, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-navy-600/30 rounded-lg">
                    <div className="p-2 bg-navy-700 rounded-lg">
                      <Flag className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-text-bright font-medium">{file.name}</p>
                      <p className="text-xs text-text-muted">{file.size}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-muted text-sm italic py-2">No attachments found.</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <div className="glass-panel rounded-xl p-6">
            <h3 className="text-sm font-semibold text-text-muted uppercase mb-4">Status</h3>
            <CustomSelect
              value={task.status}
              onChange={updateStatus}
              options={STATUS_OPTIONS}
              disabled={userProfile.role !== 'Admin' && task.createdBy !== userProfile.name}
              className="w-full"
            />
          </div>

          {/* Details Card */}
          <div className="glass-panel rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-text-muted uppercase">Details</h3>

            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Assignee</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-6 h-6 rounded-full overflow-hidden ${task.assignee?.color || 'bg-navy-600'} flex items-center justify-center text-[10px] font-bold text-white uppercase border border-white/10`}>
                    {(() => {
                      const assignee = members.find(m => m.name === task.assignee?.name);
                      return assignee?.photo ? (
                        <img src={assignee.photo} alt={assignee.name} className="w-full h-full object-cover" />
                      ) : (
                        task.assignee?.avatar || '??'
                      );
                    })()}
                  </div>
                  <span className="text-text-bright">{task.assignee?.name || 'Unassigned'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Flag className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Priority</p>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mt-1 inline-block ${task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' :
                  task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                    task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-green-500/10 text-green-500'
                  }`}>{task.priority}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Due Date</p>
                <span className="text-text-bright leading-tight">{task.dueDate ? format(parseISO(task.dueDate), 'MMM dd, yyyy') : 'No date'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Created On</p>
                <span className="text-text-bright leading-tight">{task.createdAt ? format(parseISO(task.createdAt), 'MMM dd, yyyy') : 'No date'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-text-muted" />
              <div>
                <p className="text-xs text-text-muted">Created By</p>
                <span className="text-text-bright leading-tight">{task.createdBy || 'Admin'}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          {(userProfile.role === 'Admin' || task.createdBy === userProfile.name) && (
            <div className="glass-panel rounded-xl p-6 space-y-3">
              <Link
                to="/tasks/create"
                state={{ editTask: task }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold transition-all"
              >
                <Edit2 className="w-4 h-4" />
                Edit Task
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
