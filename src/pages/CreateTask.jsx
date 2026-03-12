import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Plus,
  X,
  Upload,
  Calendar,
  Flag,
  User,
  AlertCircle,
  GripVertical,
  CheckSquare
} from 'lucide-react';
import { format } from 'date-fns';
import CustomSelect from '../components/common/CustomSelect';

const PRIORITIES = [
  { value: 'urgent', label: 'Urgent', color: 'red', icon: Flag },
  { value: 'high', label: 'High', color: 'orange', icon: Flag },
  { value: 'medium', label: 'Medium', color: 'blue', icon: Flag },
  { value: 'low', label: 'Low', color: 'green', icon: Flag },
];

const STATUSES = [
  { value: 'todo', label: 'To Do', color: 'slate' },
  { value: 'in-progress', label: 'In Progress', color: 'blue' },
  { value: 'done', label: 'Done', color: 'green' },
  { value: 'rejected', label: 'Rejected', color: 'red' },
];

const INITIAL_MEMBERS = [
  { id: 1, name: 'Sarah M.', role: 'Trainer', avatar: 'SM', color: 'bg-orange-500' },
  { id: 2, name: 'David L.', role: 'Staff', avatar: 'DL', color: 'bg-blue-600' },
  { id: 3, name: 'John D.', role: 'Trainer', avatar: 'JD', color: 'bg-emerald-500' },
];

const CreateTask = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = !!location.state?.editTask;
  const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{"role": "Admin", "name": "Admin User"}');

  const [task, setTask] = useState(location.state?.editTask || {
    title: '',
    description: '',
    assignee: null,
    priority: 'medium',
    status: 'todo',
    dueDate: '',
    attachments: [],
    subtasks: []
  });

  const [showSubtaskForm, setShowSubtaskForm] = useState(false);
  const [newSubtask, setNewSubtask] = useState({
    title: '',
    assignee: null,
    priority: 'medium',
    dueDate: ''
  });
  const [members, setMembers] = useState([]);

  useEffect(() => {
    // Redirect Guest from creation
    if (userProfile.role === 'Guest' && !isEdit) {
      navigate('/tasks/my-tasks');
      return;
    }

    // Redirect if trying to edit a task not created by the user (and not admin)
    if (isEdit && userProfile.role !== 'Admin' && location.state.editTask.createdBy !== userProfile.name) {
      navigate('/tasks/my-tasks');
      return;
    }

    const stored = JSON.parse(localStorage.getItem('team_members') || '[]');
    if (stored.length === 0) {
      localStorage.setItem('team_members', JSON.stringify(INITIAL_MEMBERS));
      setMembers(INITIAL_MEMBERS);
    } else {
      setMembers(stored);
    }
  }, [isEdit, userProfile.role, userProfile.name, navigate, location.state]);
  const [errors, setErrors] = useState({});
  const [subtaskErrors, setSubtaskErrors] = useState({});

  const validateMainForm = () => {
    const newErrors = {};
    if (!task.title.trim()) newErrors.title = 'Task title is required';
    if (!task.description.trim()) newErrors.description = 'Description is required';
    if (!task.assignee) newErrors.assignee = 'Assignee is required';
    if (!task.priority) newErrors.priority = 'Priority is required';
    if (!task.status) newErrors.status = 'Status is required';
    if (!task.dueDate) newErrors.dueDate = 'Due date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateSubtaskForm = () => {
    const newErrors = {};
    if (!newSubtask.title.trim()) newErrors.title = 'Subtask title is required';
    if (!newSubtask.assignee) newErrors.assignee = 'Assignee is required';
    if (!newSubtask.priority) newErrors.priority = 'Priority is required';
    if (!newSubtask.dueDate) newErrors.dueDate = 'Due date is required';

    setSubtaskErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddSubtask = () => {
    if (!validateSubtaskForm()) return;

    const subtask = {
      id: Date.now(),
      ...newSubtask,
      status: 'todo'
    };

    setTask(prev => ({
      ...prev,
      subtasks: [...prev.subtasks, subtask]
    }));

    setNewSubtask({ title: '', assignee: null, priority: 'medium', dueDate: '' });
    setShowSubtaskForm(false);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      type: file.type
    }));

    setTask(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...newAttachments]
    }));
  };

  const removeAttachment = (id) => {
    setTask(prev => ({
      ...prev,
      attachments: prev.attachments.filter(a => a.id !== id)
    }));
  };

  const removeSubtask = (id) => {
    setTask(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter(st => st.id !== id)
    }));
  };

  const handleSubmit = (e, saveAsDraft = false) => {
    e.preventDefault();

    // If subtask form is open, validate it first if they are trying to submit the main task
    if (showSubtaskForm && !validateSubtaskForm()) {
      return;
    }

    if (!saveAsDraft && !validateMainForm()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Save to localStorage or context
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

    if (isEdit) {
      const updatedTasks = tasks.map(t => t.id === task.id ? { ...task, isDraft: saveAsDraft } : t);
      localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    } else {
      const newTask = {
        ...task,
        id: `TSK-${String(tasks.length + 1).padStart(3, '0')}`,
        createdAt: new Date().toISOString(),
        isDraft: saveAsDraft,
        createdBy: userProfile.name
      };
      localStorage.setItem('tasks', JSON.stringify([...tasks, newTask]));
    }

    navigate('/tasks/my-tasks');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-bright">{isEdit ? 'Edit Task' : 'Create New Task'}</h1>
        <p className="text-text-muted">{isEdit ? 'Update details for this task' : 'Assign work to your team members'}</p>
      </div>

      <form className="glass-panel rounded-2xl p-8 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Task Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={task.title}
            onChange={(e) => {
              setTask(prev => ({ ...prev, title: e.target.value }));
              if (errors.title) setErrors(prev => ({ ...prev, title: null }));
            }}
            className={`w-full bg-navy-600 border ${errors.title ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-text-muted/50 transition-colors`}
            placeholder="Enter task title..."
          />
          {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            value={task.description}
            onChange={(e) => {
              setTask(prev => ({ ...prev, description: e.target.value }));
              if (errors.description) setErrors(prev => ({ ...prev, description: null }));
            }}
            rows={4}
            className={`w-full bg-navy-600 border ${errors.description ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none placeholder-text-muted/50 transition-colors`}
            placeholder="Add task details..."
          />
          {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
        </div>

        {/* Assignee, Priority, Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Assign To */}
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Assign To <span className="text-red-500">*</span>
            </label>
            <CustomSelect
              value={task.assignee?.id || ''}
              onChange={(val) => {
                const user = members.find(u => u.id === parseInt(val));
                setTask(prev => ({ ...prev, assignee: user }));
                if (errors.assignee) setErrors(prev => ({ ...prev, assignee: null }));
              }}
              options={members.map(user => ({ value: user.id, label: `${user.name} (${user.role})` }))}
              placeholder="Select assignee..."
              error={errors.assignee}
              icon={User}
            />
            {errors.assignee && <p className="mt-1 text-xs text-red-500">{errors.assignee}</p>}
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Priority <span className="text-red-500">*</span>
            </label>
            <CustomSelect
              value={task.priority}
              onChange={(val) => {
                setTask(prev => ({ ...prev, priority: val }));
                if (errors.priority) setErrors(prev => ({ ...prev, priority: null }));
              }}
              options={PRIORITIES}
              placeholder="Priority"
              error={errors.priority}
              icon={Flag}
            />
            {errors.priority && <p className="mt-1 text-xs text-red-500">{errors.priority}</p>}
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">
              Status
            </label>
            <CustomSelect
              value={task.status}
              onChange={(val) => setTask(prev => ({ ...prev, status: val }))}
              options={STATUSES}
              placeholder="Status"
              icon={CheckSquare}
            />
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Due Date <span className="text-red-500">*</span>
          </label>
          <div className="relative w-full md:w-1/3">
            <input
              type="date"
              value={task.dueDate}
              onChange={(e) => {
                setTask(prev => ({ ...prev, dueDate: e.target.value }));
                if (errors.dueDate) setErrors(prev => ({ ...prev, dueDate: null }));
              }}
              onClick={(e) => e.target.showPicker?.()}
              className={`w-full bg-navy-600 border ${errors.dueDate ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors cursor-pointer`}
            />
            <Calendar className={`absolute right-3 top-3.5 w-5 h-5 ${errors.dueDate ? 'text-red-500' : 'text-text-muted'} pointer-events-none`} />
          </div>
          {errors.dueDate && <p className="mt-1 text-xs text-red-500">{errors.dueDate}</p>}
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">
            Attachments
          </label>
          <input
            type="file"
            id="file-upload"
            className="hidden"
            multiple
            onChange={handleFileChange}
          />
          <div
            onClick={() => document.getElementById('file-upload').click()}
            className="border-2 border-dashed border-navy-700 rounded-lg p-8 text-center hover:border-blue-500/50 hover:bg-blue-500/5 transition-all cursor-pointer group"
          >
            <Upload className="w-8 h-8 text-text-muted mx-auto mb-2 group-hover:text-blue-500 transition-colors" />
            <p className="text-sm text-text-muted">
              Drag and drop files here, or <span className="text-blue-500">browse</span>
            </p>
          </div>

          {/* Attachment List */}
          {task.attachments.length > 0 && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {task.attachments.map(file => (
                <div key={file.id} className="flex items-center justify-between p-3 bg-navy-600/50 border border-navy-700 rounded-xl group/item transition-all hover:border-blue-500/30">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 bg-navy-700 rounded-lg text-blue-500 font-bold text-[10px] uppercase">
                      {file.name.split('.').pop()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-text-bright font-medium truncate">{file.name}</p>
                      <p className="text-[10px] text-text-muted">{file.size}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removeAttachment(file.id); }}
                    className="p-1.5 text-text-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Subtasks Section */}
        <div className="border-t border-navy-700 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-bright">Subtasks</h3>
            <button
              type="button"
              onClick={() => {
                if (showSubtaskForm) {
                  validateSubtaskForm();
                } else {
                  setShowSubtaskForm(true);
                }
              }}
              className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400 font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Subtask
            </button>
          </div>

          {/* Subtask List */}
          <div className="space-y-3">
            {task.subtasks.map((subtask, index) => (
              <div
                key={subtask.id}
                className="flex items-center gap-4 bg-navy-600/50 rounded-lg p-4 border border-navy-700"
              >
                <GripVertical className="w-5 h-5 text-text-muted cursor-move" />
                <div className="flex-1">
                  <p className="text-text-bright font-medium">{subtask.title}</p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-text-muted">
                    <span>Assigned to: {subtask.assignee?.name || 'Unassigned'}</span>
                    <span className={`px-2 py-0.5 rounded-full ${subtask.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                      subtask.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                        subtask.priority === 'medium' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-green-500/20 text-green-400'
                      }`}>
                      {subtask.priority}
                    </span>
                    {subtask.dueDate && (
                      <span>Due: {format(new Date(subtask.dueDate), 'MMM dd')}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeSubtask(subtask.id)}
                  className="text-text-muted hover:text-red-500 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Subtask Form */}
          {showSubtaskForm && (
            <div className="mt-4 bg-navy-600/30 rounded-lg p-4 border border-navy-700 space-y-4 shadow-xl">
              <div>
                <input
                  type="text"
                  value={newSubtask.title}
                  onChange={(e) => {
                    setNewSubtask(prev => ({ ...prev, title: e.target.value }));
                    if (subtaskErrors.title) setSubtaskErrors(prev => ({ ...prev, title: null }));
                  }}
                  placeholder="Subtask title..."
                  className={`w-full bg-navy-600 border ${subtaskErrors.title ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-2 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-text-muted/50 transition-colors`}
                />
                {subtaskErrors.title && <p className="mt-1 text-[10px] text-red-500 font-medium">Title required</p>}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <CustomSelect
                    value={newSubtask.assignee?.id || ''}
                    onChange={(val) => {
                      const user = members.find(u => u.id === parseInt(val));
                      setNewSubtask(prev => ({ ...prev, assignee: user }));
                      if (subtaskErrors.assignee) setSubtaskErrors(prev => ({ ...prev, assignee: null }));
                    }}
                    options={members.map(u => ({ value: u.id, label: u.name }))}
                    placeholder="Assignee"
                    error={subtaskErrors.assignee}
                    className="h-full"
                  />
                  {subtaskErrors.assignee && <p className="mt-1 text-[10px] text-red-500 font-medium">Required</p>}
                </div>

                <div>
                  <CustomSelect
                    value={newSubtask.priority}
                    onChange={(val) => {
                      setNewSubtask(prev => ({ ...prev, priority: val }));
                      if (subtaskErrors.priority) setSubtaskErrors(prev => ({ ...prev, priority: null }));
                    }}
                    options={PRIORITIES}
                    placeholder="Priority"
                    error={subtaskErrors.priority}
                  />
                  {subtaskErrors.priority && <p className="mt-1 text-[10px] text-red-500 font-medium">Required</p>}
                </div>

                <div className="relative">
                  <input
                    type="date"
                    value={newSubtask.dueDate}
                    onChange={(e) => {
                      setNewSubtask(prev => ({ ...prev, dueDate: e.target.value }));
                      if (subtaskErrors.dueDate) setSubtaskErrors(prev => ({ ...prev, dueDate: null }));
                    }}
                    onClick={(e) => e.target.showPicker?.()}
                    max={task.dueDate}
                    className={`w-full bg-navy-600 border ${subtaskErrors.dueDate ? 'border-red-500' : 'border-navy-700'} rounded-lg px-3 py-2 pr-10 text-sm text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors capitalize cursor-pointer`}
                  />
                  <Calendar className={`absolute right-3 top-2.5 w-4 h-4 ${subtaskErrors.dueDate ? 'text-red-500' : 'text-text-muted'} pointer-events-none`} />
                  {subtaskErrors.dueDate && <p className="mt-1 text-[10px] text-red-500 font-medium">Required</p>}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubtaskForm(false)}
                  className="px-4 py-2 text-sm text-text-muted hover:text-text-bright transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Validation Warning */}
        {task.subtasks.some(st => st.dueDate && task.dueDate && new Date(st.dueDate) > new Date(task.dueDate)) && (
          <div className="flex items-center gap-2 text-orange-500 text-sm bg-orange-500/10 p-3 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            Some subtasks have due dates after the parent task due date
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4 pt-6 border-t border-navy-700">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 text-text-muted hover:text-text-bright font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            className="px-6 py-2.5 border border-navy-700 rounded-xl text-text-bright font-medium hover:bg-navy-700 transition-colors"
          >
            {isEdit ? 'Update Draft' : 'Save as Draft'}
          </button>
          <button
            type="submit"
            onClick={(e) => handleSubmit(e, false)}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold flex items-center gap-2"
          >
            <CheckSquare className="w-5 h-5" />
            {isEdit ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;
