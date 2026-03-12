import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Send, Paperclip, User, X } from 'lucide-react';

const INITIAL_MEMBERS = [
  { id: 1, name: 'Sarah M.', email: 'sarah@banoqabil.com', role: 'Trainer', avatar: 'SM', color: 'bg-orange-500' },
  { id: 2, name: 'David L.', email: 'david@banoqabil.com', role: 'Staff', avatar: 'DL', color: 'bg-blue-600' },
  { id: 3, name: 'John D.', email: 'john@banoqabil.com', avatar: 'JD', color: 'bg-emerald-500' },
];

const MailComposePage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState({
    to: [],
    subject: '',
    body: '',
    attachments: []
  });
  const [showCC, setShowCC] = useState(false);
  const [showBCC, setShowBCC] = useState(false);
  const [errors, setErrors] = useState({});
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const loadData = () => {
      const stored = JSON.parse(localStorage.getItem('team_members') || '[]');
      if (stored.length === 0) {
        localStorage.setItem('team_members', JSON.stringify(INITIAL_MEMBERS));
        setMembers(INITIAL_MEMBERS);
      } else {
        setMembers(stored);
      }
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const addRecipient = (user) => {
    if (!email.to.find(u => u.id === user.id)) {
      setEmail(prev => ({ ...prev, to: [...prev.to, user] }));
      if (errors.to) setErrors(prev => ({ ...prev, to: null }));
    }
  };

  const removeRecipient = (userId) => {
    setEmail(prev => ({ ...prev, to: prev.to.filter(u => u.id !== userId) }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (email.to.length === 0) newErrors.to = 'At least one recipient is required';
    if (!email.subject.trim()) newErrors.subject = 'Subject is required';
    if (!email.body.trim()) newErrors.body = 'Message body is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      type: file.type
    }));

    setEmail(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...newAttachments]
    }));
  };

  const removeAttachment = (id) => {
    setEmail(prev => ({
      ...prev,
      attachments: prev.attachments.filter(a => a.id !== id)
    }));
  };

  const handleSend = () => {
    if (!validateForm()) return;

    // Get current user profile
    const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{"name": "Guest User", "email": "guest@banoqabil.com"}');

    // Save to localStorage
    const storedEmails = JSON.parse(localStorage.getItem('emails') || '[]');
    const newEmail = {
      id: Date.now(),
      from: {
        name: userProfile.name,
        email: userProfile.email,
        avatar: userProfile.avatar || userProfile.name.substring(0, 2).toUpperCase(),
        color: userProfile.color || 'bg-navy-600',
        photo: userProfile.photo
      },
      to: email.to,
      subject: email.subject,
      body: email.body,
      preview: email.body.substring(0, 100) + (email.body.length > 100 ? '...' : ''),
      time: new Date().toISOString(),
      read: true,
      starred: false,
      folder: 'sent',
      attachments: email.attachments
    };

    localStorage.setItem('emails', JSON.stringify([newEmail, ...storedEmails]));

    alert('Email sent successfully!');
    navigate('/mail/inbox');
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link to="/mail/inbox" className="p-2 bg-navy-600 border border-navy-700 rounded-lg hover:bg-navy-700 transition-colors">
          <ArrowLeft className="w-5 h-5 text-text-muted" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Compose Email</h1>
          <p className="text-text-muted">Send a message to your team</p>
        </div>
      </div>

      <form className="glass-panel rounded-xl p-6 space-y-4">
        {/* To Field */}
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">To <span className="text-red-500">*</span></label>
          <div className={`bg-navy-600 border ${errors.to ? 'border-red-500' : 'border-navy-700'} rounded-lg p-2 min-h-[50px] flex flex-wrap gap-2 transition-colors`}>
            {email.to.map(user => (
              <div key={user.id} className="flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 rounded-full px-3 py-1">
                <div className={`w-5 h-5 rounded-full overflow-hidden ${user.color} flex items-center justify-center text-[10px] font-bold text-white border border-white/10`}>
                  {user.photo ? (
                    <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user.avatar
                  )}
                </div>
                <span className="text-text-bright text-sm">{user.name}</span>
                <button type="button" onClick={() => removeRecipient(user.id)} className="text-text-muted hover:text-text-bright">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Add recipients..."
                className="w-full bg-transparent text-text-main focus:outline-none"
                onFocus={() => document.getElementById('recipient-dropdown').classList.remove('hidden')}
              />
              <div id="recipient-dropdown" className="hidden absolute top-full left-0 right-0 mt-1 bg-navy-600 border border-navy-700 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                {members.filter(u => !email.to.find(t => t.id === u.id)).map(user => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => { addRecipient(user); document.getElementById('recipient-dropdown').classList.add('hidden'); }}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-navy-700 transition-colors text-left"
                  >
                    <div className={`w-8 h-8 rounded-full overflow-hidden ${user.color} flex items-center justify-center text-white font-bold text-sm border border-white/10`}>
                      {user.photo ? (
                        <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        user.avatar
                      )}
                    </div>
                    <div>
                      <p className="text-text-bright text-sm">{user.name}</p>
                      <p className="text-xs text-text-muted">{user.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          {errors.to && <p className="mt-1 text-xs text-red-500">{errors.to}</p>}
        </div>

        {/* CC/BCC Toggle */}
        <div className="flex gap-4 text-sm">
          <button type="button" onClick={() => setShowCC(!showCC)} className="text-blue-500 hover:underline">
            {showCC ? 'Hide CC' : 'Add CC'}
          </button>
          <button type="button" onClick={() => setShowBCC(!showBCC)} className="text-blue-500 hover:underline">
            {showBCC ? 'Hide BCC' : 'Add BCC'}
          </button>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Subject <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={email.subject}
            onChange={(e) => {
              setEmail(prev => ({ ...prev, subject: e.target.value }));
              if (errors.subject) setErrors(prev => ({ ...prev, subject: null }));
            }}
            className={`w-full bg-navy-600 border ${errors.subject ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-main focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-text-muted/50 transition-colors`}
            placeholder="Enter subject..."
          />
          {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
        </div>

        {/* Body */}
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Message <span className="text-red-500">*</span></label>
          <textarea
            value={email.body}
            onChange={(e) => {
              setEmail(prev => ({ ...prev, body: e.target.value }));
              if (errors.body) setErrors(prev => ({ ...prev, body: null }));
            }}
            rows={12}
            className={`w-full bg-navy-600 border ${errors.body ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-main focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none placeholder-text-muted/50 transition-colors`}
            placeholder="Write your message..."
          />
          {errors.body && <p className="mt-1 text-xs text-red-500">{errors.body}</p>}
        </div>

        {/* Attachments List */}
        {email.attachments.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {email.attachments.map(file => (
              <div key={file.id} className="flex items-center gap-2 bg-navy-600 border border-navy-700 rounded-lg px-3 py-1.5 group">
                <Paperclip className="w-3.5 h-3.5 text-text-muted" />
                <div className="flex flex-col">
                  <span className="text-xs text-text-bright truncate max-w-[150px]">{file.name}</span>
                  <span className="text-[10px] text-text-muted">{file.size}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(file.id)}
                  className="p-1 text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-navy-700">
          <div className="flex items-center gap-2">
            <input
              type="file"
              id="mail-attachment"
              className="hidden"
              multiple
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => document.getElementById('mail-attachment').click()}
              className="p-2 text-text-muted hover:text-text-bright hover:bg-navy-700 rounded-lg transition-colors"
            >
              <Paperclip className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/mail/inbox')}
              className="px-6 py-2.5 text-text-muted hover:text-text-bright font-medium transition-colors"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSend}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold flex items-center gap-2 transition-all"
            >
              <Send className="w-5 h-5" />
              Send
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default MailComposePage;
