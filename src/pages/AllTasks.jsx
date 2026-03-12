import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import CustomSelect from '../components/common/CustomSelect';
import ExportTaskModal from '../components/common/ExportTaskModal';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  Eye,
  CheckSquare,
  X,
  ChevronDown,
  Calendar
} from 'lucide-react';

const ROLES = ['All', 'Admin', 'Trainer', 'Staff', 'Guest'];
const STATUSES = ['All', 'To Do', 'In Progress', 'Done', 'Rejected'];
const PRIORITIES = ['All', 'Low', 'Medium', 'High', 'Urgent'];

const AllTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    status: 'All',
    priority: 'All',
    role: 'All',
    fromDate: '',
    toDate: ''
  });
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // userProfile for AllTasks component
  const [userProfile, setUserProfile] = useState(() => {
    return JSON.parse(localStorage.getItem('user_profile') || '{"role": "Guest"}');
  });
  const isAdmin = userProfile.role === 'Admin';
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const loadData = () => {
      const stored = JSON.parse(localStorage.getItem('tasks') || '[]');
      setTasks(stored);
      const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
      setMembers(storedMembers);
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
      task.id.toLowerCase().includes(filters.search.toLowerCase());
    const matchesStatus = filters.status === 'All' || task.status === filters.status.toLowerCase().replace(' ', '-');
    const matchesPriority = filters.priority === 'All' || task.priority === filters.priority.toLowerCase();
    const matchesRole = filters.role === 'All' || task.assignee?.role === filters.role;

    // Date filtering logic
    const taskDueDate = task.dueDate ? parseISO(task.dueDate) : null;
    const fromDate = filters.fromDate ? parseISO(filters.fromDate) : null;
    const toDate = filters.toDate ? parseISO(filters.toDate) : null;

    const matchesFromDate = !fromDate || (taskDueDate && taskDueDate >= fromDate);
    const matchesToDate = !toDate || (taskDueDate && taskDueDate <= toDate);

    return matchesSearch && matchesStatus && matchesPriority && matchesRole && matchesFromDate && matchesToDate;
  });

  const statusCounts = {
    'To Do': tasks.filter(t => t.status === 'todo').length,
    'In Progress': tasks.filter(t => t.status === 'in-progress').length,
    'Done': tasks.filter(t => t.status === 'done').length,
    'Rejected': tasks.filter(t => t.status === 'rejected').length,
    'Overdue': tasks.filter(t => {
      const due = parseISO(t.dueDate);
      return due < new Date() && t.status !== 'done';
    }).length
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

  const clearFilters = () => {
    setFilters({
      search: '',
      status: 'All',
      priority: 'All',
      role: 'All',
      fromDate: '',
      toDate: ''
    });
  };

  const handleBulkAction = (action) => {
    const selectedTasksData = tasks.filter(t => selectedTasks.includes(t.id));
    const isOwnerOfAll = selectedTasksData.every(t => t.createdBy === userProfile.name);

    if (!isAdmin && !isOwnerOfAll) {
      alert(`You can only perform bulk actions on tasks that you have created yourself.`);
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
    const currentTask = tasks.find(t => t.id === id);
    if (!isAdmin && currentTask.createdBy !== userProfile.name) {
      alert('You can only delete tasks you have created.');
      return;
    }

    if (window.confirm('Are you sure you want to delete this task?')) {
      const updated = tasks.filter(t => t.id !== id);
      setTasks(updated);
      localStorage.setItem('tasks', JSON.stringify(updated));
    }
  };

  return (
    <div className="space-y-6">
      <ExportTaskModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        tasks={filteredTasks}
        fileNamePrefix="all_tasks"
      />
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">All Tasks</h1>
          <p className="text-text-muted">System-wide task management and oversight</p>
        </div>
        <button
          onClick={() => setShowExportModal(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white text-sm font-medium flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Status Chips */}
      <div className="flex flex-wrap gap-3">
        {Object.entries(statusCounts).map(([status, count]) => (
          <button
            key={status}
            onClick={() => setFilters(prev => ({ ...prev, status: status === filters.status ? 'All' : status }))}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filters.status === status
              ? 'bg-blue-600 text-white'
              : 'bg-navy-600 text-text-muted hover:text-text-bright border border-navy-700'
              }`}
          >
            {status}: {count}
          </button>
        ))}
      </div>

      {/* Filters Bar */}
      <div className="glass-panel rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-text-muted" />
            <input
              type="text"
              placeholder="Search by title or task ID..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full h-10 bg-navy-600 border border-navy-700 rounded-lg pl-10 pr-4 py-0 text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex gap-2 items-center">
            <CustomSelect
              value={filters.status}
              onChange={(val) => setFilters(prev => ({ ...prev, status: val }))}
              options={STATUSES.map(s => ({ value: s, label: s }))}
              compact={true}
              className="w-36"
            />

            <CustomSelect
              value={filters.priority}
              onChange={(val) => setFilters(prev => ({ ...prev, priority: val }))}
              options={PRIORITIES.map(p => ({ value: p, label: p }))}
              compact={true}
              className="w-36"
            />

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border ${showFilters ? 'bg-blue-600 border-blue-600 text-white' : 'border-navy-700 text-text-muted hover:text-text-bright'
                }`}
            >
              <Filter className="w-4 h-4" />
              More Filters
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={clearFilters}
              className="px-4 py-2 text-text-muted hover:text-text-bright text-sm"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="pt-4 border-t border-navy-700 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-text-muted mb-1">Role</label>
              <CustomSelect
                value={filters.role}
                onChange={(val) => setFilters(prev => ({ ...prev, role: val }))}
                options={ROLES.map(r => ({ value: r, label: r }))}
                compact={true}
              />
            </div>
            <div className="relative">
              <label className="block text-xs text-text-muted mb-1">From Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.fromDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, fromDate: e.target.value }))}
                  onClick={(e) => e.target.showPicker?.()}
                  className="w-full bg-navy-600 border border-navy-700 rounded-lg px-3 py-2 pr-9 text-text-main text-sm cursor-pointer"
                />
                <Calendar className="absolute right-2.5 top-2 w-4 h-4 text-text-muted pointer-events-none" />
              </div>
            </div>
            <div className="relative">
              <label className="block text-xs text-text-muted mb-1">To Date</label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.toDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, toDate: e.target.value }))}
                  onClick={(e) => e.target.showPicker?.()}
                  className="w-full bg-navy-600 border border-navy-700 rounded-lg px-3 py-2 pr-9 text-text-main text-sm cursor-pointer"
                />
                <Calendar className="absolute right-2.5 top-2 w-4 h-4 text-text-muted pointer-events-none" />
              </div>
            </div>
          </div>
        )}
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

      {/* Tasks Table */}
      <div className="glass-panel rounded-xl">
        <table className="w-full">
          <thead className="bg-navy-600 text-xs uppercase font-bold text-text-muted">
            <tr>
              <th className="px-4 py-4 w-10">
                <input
                  type="checkbox"
                  checked={selectedTasks.length === filteredTasks.length && filteredTasks.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-navy-700 bg-navy-700 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <th className="px-4 py-4 text-left">ID</th>
              <th className="px-4 py-4 text-left">Title</th>
              <th className="px-4 py-4 text-left">Created By</th>
              <th className="px-4 py-4 text-left">Assigned To</th>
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
                    className="rounded border-navy-700 bg-navy-700 text-blue-600 focus:ring-blue-500"
                  />
                </td>
                <td className="px-4 py-4 text-sm font-mono text-text-muted">{task.id}</td>
                <td className="px-4 py-4">
                  <span className="text-text-bright font-medium">{task.title}</span>
                </td>
                <td className="px-4 py-4 text-sm text-text-muted">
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
                          <span>{task.createdBy || 'Admin'}</span>
                        </>
                      );
                    })()}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full overflow-hidden ${task.assignee?.color || 'bg-navy-600'} flex items-center justify-center text-[10px] font-bold text-white border border-white/10`}>
                      {(() => {
                        const assignee = members.find(m => m.name === task.assignee?.name);
                        return assignee?.photo ? (
                          <img src={assignee.photo} alt={assignee.name} className="w-full h-full object-cover" />
                        ) : (
                          task.assignee?.avatar || '??'
                        );
                      })()}
                    </div>
                    <span className="text-sm text-text-main">{task.assignee?.name || 'Unassigned'}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-center">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold whitespace-nowrap capitalize ${task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' :
                    task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' :
                      task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500' :
                        'bg-green-500/10 text-green-500'
                    }`}>
                    {task.priority}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap capitalize ${task.status === 'done' ? 'bg-emerald-500/10 text-emerald-500' :
                    task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-500' :
                      task.status === 'overdue' ? 'bg-red-500/10 text-red-500' :
                        'bg-navy-600 text-text-muted'
                    }`}>
                    {task.status.replace('-', ' ')}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-text-muted">
                  {task.dueDate ? format(parseISO(task.dueDate), 'MMM dd, yyyy') : '-'}
                </td>
                <td className="px-4 py-4 text-sm text-text-muted">
                  {task.subtasks?.length > 0 ? (
                    <span>{task.subtasks.filter(st => st.status === 'done').length}/{task.subtasks.length}</span>
                  ) : (
                    '-'
                  )}
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link to={`/tasks/${task.id}`} className="p-1 text-text-muted hover:text-blue-400">
                      <Eye className="w-4 h-4" />
                    </Link>
                    {(isAdmin || task.createdBy === userProfile.name) && (
                      <>
                        <Link to="/tasks/create" state={{ editTask: task }} className="p-1 text-text-muted hover:text-emerald-400">
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDeleteTask(task.id)} className="p-1 text-text-muted hover:text-red-400">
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
    </div>
  );
};

export default AllTasks;
