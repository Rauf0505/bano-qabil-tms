import { useState, useEffect } from 'react';
import { Lightbulb, Check, X, ThumbsUp, MessageSquare, Plus } from 'lucide-react';

const MOCK_SUGGESTIONS = [
  { id: 1, title: 'Add dark mode support', description: 'Users have been requesting a dark mode option for better accessibility.', author: 'Guest User', votes: 15, status: 'pending', date: '2026-02-25', recipient: 'Everyone' },
  { id: 2, title: 'Add export to PDF feature', description: 'Allow users to export their reports and tasks as PDF documents.', author: 'Sarah M.', votes: 12, status: 'approved', date: '2026-02-20', recipient: 'Everyone' },
  { id: 3, title: 'Add mobile app notification', description: 'Push notifications for mobile app users when tasks are assigned.', author: 'David L.', votes: 8, status: 'pending', date: '2026-02-22', recipient: 'Everyone' },
  { id: 4, title: 'Improve search functionality', description: 'Add filters and advanced search options for better task finding.', author: 'Rana K.', votes: 6, status: 'rejected', date: '2026-02-18', recipient: 'Everyone' },
];

const SuggestionModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({ title: '', description: '', recipient: 'Everyone' });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-opacity">
      <div className="bg-navy-800 border border-navy-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-navy-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-600/10 flex items-center justify-center text-yellow-500">
              <Lightbulb className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-text-bright">New Suggestion</h2>
          </div>
          <button onClick={onClose} className="p-2 text-text-muted hover:text-red-400 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); onClose(); setFormData({ title: '', description: '', recipient: 'Everyone' }); }} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="What's your suggestion?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Description</label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Provide more details..."
            />
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-3 bg-navy-700 hover:bg-navy-600 rounded-xl text-text-bright font-medium transition-colors">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold transition-all shadow-lg shadow-blue-500/20">Submit Suggestion</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Suggestions = () => {
  const [userProfile, setUserProfile] = useState(() => JSON.parse(localStorage.getItem('user_profile') || '{"role": "Guest"}'));
  const [members, setMembers] = useState(() => JSON.parse(localStorage.getItem('team_members') || '[]'));
  const isAdmin = userProfile.role === 'Admin';

  const [suggestions, setSuggestions] = useState(() => {
    const saved = localStorage.getItem('suggestions');
    return saved ? JSON.parse(saved) : MOCK_SUGGESTIONS;
  });

  useEffect(() => {
    const handleStorage = () => {
      setUserProfile(JSON.parse(localStorage.getItem('user_profile') || '{"role": "Guest"}'));
      setMembers(JSON.parse(localStorage.getItem('team_members') || '[]'));
      const savedSuggestions = localStorage.getItem('suggestions');
      if (savedSuggestions) setSuggestions(JSON.parse(savedSuggestions));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const [showStatusBanner, setShowStatusBanner] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const addSuggestion = (data) => {
    const newSuggestion = {
      ...data,
      id: Date.now(),
      author: userProfile.name,
      votes: 0,
      status: 'pending',
      date: new Date().toISOString().split('T')[0]
    };
    const updated = [newSuggestion, ...suggestions];
    setSuggestions(updated);
    localStorage.setItem('suggestions', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
  };

  const filteredSuggestions = isAdmin ? suggestions : suggestions.filter(s =>
    s.recipient === 'Everyone' || s.recipient === userProfile.name || s.author === userProfile.name
  );

  const updateStatus = (id, status) => {
    const updatedSuggestions = suggestions.map(s => s.id === id ? { ...s, status } : s);
    setSuggestions(updatedSuggestions);
    localStorage.setItem('suggestions', JSON.stringify(updatedSuggestions));

    if (status === 'approved') {
      const approvedSuggestion = suggestions.find(s => s.id === id);
      if (approvedSuggestion) {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const members = JSON.parse(localStorage.getItem('team_members') || '[]');

        // Find a default assignee (first Admin)
        const defaultAssignee = members.find(m => m.role === 'Admin') || members[0] || null;

        const newTask = {
          id: `TSK-${String(tasks.length + 1).padStart(3, '0')}`,
          title: approvedSuggestion.title,
          description: approvedSuggestion.description,
          status: 'todo',
          priority: 'medium',
          assignee: defaultAssignee,
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week from now
          attachments: [],
          subtasks: [],
          starred: false,
          createdAt: new Date().toISOString(),
          createdBy: userProfile.name,
          isDraft: false
        };

        const updatedTasks = [...tasks, newTask];
        localStorage.setItem('tasks', JSON.stringify(updatedTasks));

        // Dispatch storage event to update other components
        window.dispatchEvent(new Event('storage'));
        setShowStatusBanner({ type: 'approved', title: approvedSuggestion.title });
        setTimeout(() => setShowStatusBanner(null), 3000);
      }
    } else if (status === 'rejected') {
      setShowStatusBanner({ type: 'rejected' });
      setTimeout(() => setShowStatusBanner(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Suggestions</h1>
          <p className="text-text-muted">Review and manage suggestions from Guests, Trainers, and Staff</p>
        </div>
        {!isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            New Suggestion
          </button>
        )}
      </div>

      <SuggestionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={addSuggestion}
      />

      {showStatusBanner && (
        <div className={`p-4 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-4 duration-300 ${showStatusBanner.type === 'approved' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border border-red-500/20 text-red-500'
          }`}>
          <div className="flex items-center gap-3">
            {showStatusBanner.type === 'approved' ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
            <p className="text-sm font-medium">
              {showStatusBanner.type === 'approved'
                ? `Successfully approved! "${showStatusBanner.title}" has been added to Tasks.`
                : 'Suggestion has been rejected.'}
            </p>
          </div>
          <button onClick={() => setShowStatusBanner(null)}>
            <X className="w-4 h-4 opacity-50 hover:opacity-100" />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-4">
          <p className="text-sm text-text-muted">Total</p>
          <p className="text-2xl font-bold text-text-bright">{filteredSuggestions.length}</p>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <p className="text-sm text-text-muted">Pending</p>
          <p className="text-2xl font-bold text-orange-500">{filteredSuggestions.filter(s => s.status === 'pending').length}</p>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <p className="text-sm text-text-muted">Approved</p>
          <p className="text-2xl font-bold text-emerald-500">{filteredSuggestions.filter(s => s.status === 'approved').length}</p>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <p className="text-sm text-text-muted">Rejected</p>
          <p className="text-2xl font-bold text-red-500">{filteredSuggestions.filter(s => s.status === 'rejected').length}</p>
        </div>
      </div>

      {/* Suggestions List */}
      <div className="space-y-4">
        {filteredSuggestions.map((suggestion) => (
          <div key={suggestion.id} className="glass-panel rounded-xl p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-text-bright">{suggestion.title}</h3>
                  <p className="text-sm text-text-main mt-1">{suggestion.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-text-muted">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full overflow-hidden bg-navy-700 flex items-center justify-center text-[8px] font-bold text-white border border-white/10">
                        {(() => {
                          const author = members.find(m => m.name === suggestion.author);
                          return author?.photo ? (
                            <img src={author.photo} alt={author.name} className="w-full h-full object-cover" />
                          ) : (
                            suggestion.author.substring(0, 2).toUpperCase()
                          );
                        })()}
                      </div>
                      <span>By {suggestion.author}</span>
                    </div>
                    <span className="w-1 h-1 bg-navy-700 rounded-full"></span>
                    <span>To: <span className="text-blue-500 font-semibold">{suggestion.recipient || 'Everyone'}</span></span>
                    <span className="w-1 h-1 bg-navy-700 rounded-full"></span>
                    <span>{suggestion.date}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1 px-3 py-1.5 bg-navy-700/50 rounded-lg text-text-muted hover:text-text-bright transition-colors text-sm">
                  <ThumbsUp className="w-4 h-4" />
                  {suggestion.votes}
                </button>
              </div>
            </div>

            {/* Actions - Only Admins can approve/reject */}
            {suggestion.status === 'pending' && isAdmin && (
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-navy-700">
                <button
                  onClick={() => updateStatus(suggestion.id, 'approved')}
                  className="flex items-center gap-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white text-sm font-medium"
                >
                  <Check className="w-4 h-4" />
                  Approve
                </button>
                <button
                  onClick={() => updateStatus(suggestion.id, 'rejected')}
                  className="flex items-center gap-1 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white text-sm font-medium"
                >
                  <X className="w-4 h-4" />
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Suggestions;
