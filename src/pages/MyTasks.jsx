import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Star,
  Calendar,
  MoreVertical,
  Grid,
  List,
  AlertCircle,
  CheckSquare,
  Clock,
  Eye,
  Edit2,
  Trash2,
  X,
  Download
} from 'lucide-react';
import { format, isPast, isToday, parseISO } from 'date-fns';
import CustomSelect from '../components/common/CustomSelect';
import { SortAsc } from 'lucide-react';
import ExportTaskModal from '../components/common/ExportTaskModal';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'rejected', label: 'Rejected' }
];

const SORT_OPTIONS = [
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'created', label: 'Created Date' },
  { value: 'status', label: 'Status' }
];

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'todo', label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
  { id: 'overdue', label: 'Overdue' },
];

const STATUS_COLORS = {
  'todo': 'bg-slate-500',
  'in-progress': 'bg-blue-500',
  'done': 'bg-emerald-500',
  'overdue': 'bg-red-500'
};

const PRIORITY_COLORS = {
  'urgent': 'bg-red-500',
  'high': 'bg-orange-500',
  'medium': 'bg-blue-500',
  'low': 'bg-green-500'
};

const MyTasks = () => {
  const location = useLocation();
  const isAssignedView = location.pathname.includes('/assigned');
  const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{"role": "Admin", "name": "Admin User"}');

  const [tasks, setTasks] = useState([]);
  const isAdmin = userProfile.role === 'Admin' || userProfile.role === 'SuperAdmin';
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  const [sortBy, setSortBy] = useState('dueDate');
  const [showOverdueAlert, setShowOverdueAlert] = useState(true);
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [showExportModal, setShowExportModal] = useState(false);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const loadData = () => {
      const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      setTasks(storedTasks);
      const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
      setMembers(storedMembers);
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const toggleStar = (taskId) => {
    const updated = tasks.map(t =>
      t.id === taskId ? { ...t, starred: !t.starred } : t
    );
    setTasks(updated);
    localStorage.setItem('tasks', JSON.stringify(updated));
  };

  const updateStatus = (taskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    const isAssignee = task?.assignee?.name === userProfile.name;
    if (!isAdmin && !isAssignee && task?.createdBy !== userProfile.name) {
      alert("You cannot change the status of a task you are not assigned to or didn't create.");
      return;
    }
    const updated = tasks.map(t =>
      t.id === taskId ? { ...t, status: newStatus } : t
    );
    setTasks(updated);
    localStorage.setItem('tasks', JSON.stringify(updated));
  };

  const toggleSelectAll = () => {
    if (selectedTasks.length === filteredTasks.length) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(filteredTasks.map(t => t.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedTasks(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkAction = (action) => {
    const isAdmin = userProfile.role === 'Admin';
    const selectedTasksData = tasks.filter(t => selectedTasks.includes(t.id));
    const isOwnerOfAll = selectedTasksData.every(t => t.createdBy === userProfile.name);

    if (!isAdmin && !isOwnerOfAll) {
      alert(`You can only ${action} tasks that you have created yourself.`);
      return;
    }

    if (action === 'delete') {
      const updated = tasks.filter(t => !selectedTasks.includes(t.id));
      setTasks(updated);
      localStorage.setItem('tasks', JSON.stringify(updated));
      setSelectedTasks([]);
    } else if (action === 'done') {
      const updated = tasks.map(t =>
        selectedTasks.includes(t.id) ? { ...t, status: 'done' } : t
      );
      setTasks(updated);
      localStorage.setItem('tasks', JSON.stringify(updated));
      setSelectedTasks([]);
    }
  };

  const handleDeleteTask = (id) => {
    const isAdmin = userProfile.role === 'Admin';
    const task = tasks.find(t => t.id === id);
    if (!isAdmin && task?.createdBy !== userProfile.name) {
      alert("You cannot delete a task you didn't create.");
      return;
    }
    if (window.confirm('Are you sure you want to delete this task?')) {
      const updated = tasks.filter(t => t.id !== id);
      setTasks(updated);
      localStorage.setItem('tasks', JSON.stringify(updated));
    }
  };

  const userTasks = tasks.filter(task => {
    if (isAssignedView) {
      return task.createdBy === userProfile.name;
    } else {
      if (userProfile.role === 'Admin') {
        // Admin sees tasks they assigned themselves OR tasks they created for others (as they are personal responsibility)
        // Actually the requirement is: "shown all task that are created by him and task that he assigned himself"
        return task.assignee?.name === userProfile.name || task.createdBy === userProfile.name;
      }
      return task.assignee?.name === userProfile.name;
    }
  });

  const filteredTasks = userTasks.filter(task => {
    if (activeTab === 'all') return true;
    const hasValidDate = task.dueDate && task.dueDate.trim() !== '';
    if (activeTab === 'overdue') {
      if (!hasValidDate) return false;
      const dueDate = parseISO(task.dueDate);
      return isPast(dueDate) && task.status !== 'done';
    }
    return task.status === activeTab;
  });

  const overdueCount = userTasks.filter(t => {
    const hasValidDate = t.dueDate && t.dueDate.trim() !== '';
    if (!hasValidDate) return false;
    const dueDate = parseISO(t.dueDate);
    return isPast(dueDate) && t.status !== 'done';
  }).length;

  const getPriorityColor = (priority) => {
    return PRIORITY_COLORS[priority] || 'bg-slate-500';
  };

  return (
    <div className="space-y-6">
      <ExportTaskModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        tasks={filteredTasks}
        fileNamePrefix="my_tasks"
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">
            {isAssignedView ? 'Tasks Assigned By Me' : 'My Tasks'}
          </h1>
          <p className="text-text-muted">
            {isAssignedView ? 'Track tasks you have assigned to others' : 'Manage your assigned tasks and track progress'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowExportModal(true)}
            className="hidden sm:flex px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-white font-bold text-sm items-center gap-2 transition-colors"
          >
            <Download className="w-5 h-5" />
            Export CSV
          </button>
          {userProfile.role !== 'Guest' && (
            <Link
              to="/tasks/create"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold text-sm flex items-center gap-2 transition-colors"
            >
              <CheckSquare className="w-5 h-5" />
              Create Task
            </Link>
          )}
        </div>
      </div>

      {/* Overdue Alert */}
      {showOverdueAlert && overdueCount > 0 && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <div>
              <p className="text-red-400 font-semibold">You have {overdueCount} overdue task{overdueCount > 1 ? 's' : ''}</p>
              <p className="text-red-400/70 text-sm">Please review and update their status</p>
            </div>
          </div>
          <button
            onClick={() => setShowOverdueAlert(false)}
            className="text-red-400 hover:text-red-300"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters Bar */}
      <div className="glass-panel rounded-xl p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto h-10">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-text-muted hover:text-text-bright hover:bg-navy-700'
                  }`}
              >
                {tab.label}
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${activeTab === tab.id ? 'bg-blue-500' : 'bg-navy-600 text-text-muted'
                  }`}>
                  {tab.id === 'all' ? userTasks.length :
                    tab.id === 'overdue' ? overdueCount :
                      userTasks.filter(t => t.status === tab.id).length}
                </span>
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-muted">Sort by:</span>
              <CustomSelect
                value={sortBy}
                onChange={setSortBy}
                options={SORT_OPTIONS}
                placeholder="Sort by"
                compact={true}
                className="w-36"
                icon={SortAsc}
              />
            </div>

            <div className="flex bg-navy-600 rounded-lg p-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-navy-700 text-text-bright' : 'text-text-muted'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-navy-700 text-text-bright' : 'text-text-muted'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedTasks.length > 0 && (
        <div className="bg-blue-600/10 border border-blue-500/20 rounded-lg p-4 flex items-center justify-between">
          <span className="text-blue-400 font-medium">
            {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => handleBulkAction('done')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white text-sm font-medium flex items-center gap-2"
            >
              <CheckSquare className="w-4 h-4" />
              Mark Done
            </button>
            <button
              onClick={() => handleBulkAction('delete')}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white text-sm font-medium flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
            <button
              onClick={() => setSelectedTasks([])}
              className="px-4 py-2 text-text-muted hover:text-text-bright"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Task List */}
      {viewMode === 'list' ? (
        <div className="glass-panel rounded-xl">
          <table className="w-full">
            <thead className="bg-navy-600 text-xs uppercase font-bold text-text-muted">
              <tr>
                <th className="px-4 py-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedTasks.length === filteredTasks.length && filteredTasks.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-navy-700 bg-navy-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
                <th className="px-4 py-4 text-left">ID</th>
                <th className="px-4 py-4 text-left">Title</th>
                <th className="px-4 py-4 text-left">{isAssignedView ? 'Assigned To' : 'Assigned By'}</th>
                <th className="px-4 py-4 text-left">Priority</th>
                <th className="px-4 py-4 text-left">Status</th>
                <th className="px-4 py-4 text-left">Due Date</th>
                <th className="px-4 py-4 text-left">Subtasks</th>
                <th className="px-4 py-4 text-left w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-700/50">
              {filteredTasks.map(task => (
                <tr key={task.id} className="hover:bg-navy-700/30 transition-colors group">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedTasks.includes(task.id)}
                      onChange={() => toggleSelect(task.id)}
                      className="rounded border-navy-700 bg-navy-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-4 text-sm font-mono text-text-muted whitespace-nowrap">{task.id}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleStar(task.id)}
                        className={`${task.starred ? 'text-yellow-500' : 'text-text-muted hover:text-yellow-500'}`}
                      >
                        <Star className={`w-4 h-4 ${task.starred ? 'fill-current' : ''}`} />
                      </button>
                      <span className="text-text-bright font-medium">{task.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {isAssignedView ? (
                      <div className="flex items-center gap-2">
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
                        <span className="text-sm text-text-main whitespace-nowrap">{task.assignee?.name || 'Unassigned'}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        {(() => {
                          const creator = members.find(m => m.name === task.createdBy);
                          return (
                            <>
                              <div className={`w-6 h-6 rounded-full overflow-hidden ${creator?.color || 'bg-blue-600'} flex items-center justify-center text-[10px] font-bold text-white uppercase border border-white/10`}>
                                {creator?.photo ? (
                                  <img src={creator.photo} alt={creator.name} className="w-full h-full object-cover" />
                                ) : (
                                  creator?.avatar || task.createdBy?.substring(0, 2).toUpperCase() || '??'
                                )}
                              </div>
                              <span className="text-sm text-text-main whitespace-nowrap">{task.createdBy || 'Admin'}</span>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' :
                      task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                        task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-green-500/10 text-green-500'
                      }`}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <CustomSelect
                      value={task.status}
                      onChange={(val) => updateStatus(task.id, val)}
                      options={STATUS_OPTIONS}
                      compact={true}
                      className="w-36"
                      disabled={!isAdmin && task.createdBy !== userProfile.name}
                    />
                  </td>
                  <td className="px-4 py-4 text-sm text-text-muted whitespace-nowrap">
                    {task.dueDate ? format(parseISO(task.dueDate), 'MMM dd, yyyy') : '-'}
                  </td>
                  <td className="px-4 py-4">
                    {task.subtasks?.length > 0 ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-text-muted">{task.subtasks.filter(st => st.status === 'done').length}/{task.subtasks.length}</span>
                        <div className="w-12 h-1 bg-navy-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full"
                            style={{ width: `${(task.subtasks.filter(st => st.status === 'done').length / task.subtasks.length) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-text-muted">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link to={`/tasks/${task.id}`} className="p-1 text-text-muted hover:text-blue-400 transition-colors">
                        <Eye className="w-4 h-4" />
                      </Link>
                      {(isAdmin || task.createdBy === userProfile.name) && (
                        <>
                          <Link to="/tasks/create" state={{ editTask: task }} className="p-1 text-text-muted hover:text-emerald-400 transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button onClick={() => handleDeleteTask(task.id)} className="p-1 text-text-muted hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map(task => (
            <div key={task.id} className="glass-panel rounded-xl p-6 hover:border-blue-500/30 transition-all hover:-translate-y-1 duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' :
                  task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                    task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-green-500/10 text-green-500'
                  }`}>
                  {task.priority}
                </span>
                <button
                  onClick={() => toggleStar(task.id)}
                  className={`${task.starred ? 'text-yellow-500' : 'text-text-muted hover:text-yellow-500'}`}
                >
                  <Star className={`w-5 h-5 ${task.starred ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="mb-4">
                <p className="text-[10px] font-mono text-text-muted mb-1">{task.id}</p>
                <h3 className="text-text-bright font-bold line-clamp-2 group-hover:text-blue-500 transition-colors">{task.title}</h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">{isAssignedView ? 'Assigned to' : 'Assigned by'}</span>
                  <div className="flex items-center gap-2">
                    {isAssignedView ? (
                      <>
                        <span className="text-text-bright font-medium">{task.assignee?.name || 'Unassigned'}</span>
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
                      </>
                    ) : (
                      <>
                        {(() => {
                          const creator = members.find(m => m.name === task.createdBy);
                          return (
                            <>
                              <span className="text-text-bright font-medium">{task.createdBy || 'Admin'}</span>
                              <div className={`w-6 h-6 rounded-full overflow-hidden ${creator?.color || 'bg-blue-600'} flex items-center justify-center text-[10px] font-bold text-white uppercase border border-white/10`}>
                                {creator?.photo ? (
                                  <img src={creator.photo} alt={creator.name} className="w-full h-full object-cover" />
                                ) : (
                                  creator?.avatar || task.createdBy?.substring(0, 2).toUpperCase() || '??'
                                )}
                              </div>
                            </>
                          );
                        })()}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs border-t border-navy-700/50 pt-4">
                  <div className="flex items-center gap-2 text-text-muted">
                    <Calendar className="w-4 h-4" />
                    <span>{task.dueDate && task.dueDate.trim() !== '' ? format(parseISO(task.dueDate), 'MMM dd') : 'No date'}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${task.status === 'done' ? 'bg-emerald-500/10 text-emerald-500' :
                    task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-500' :
                      'bg-navy-600 text-text-muted border border-navy-700'
                    }`}>
                    {task.status.replace('-', ' ')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTasks;
