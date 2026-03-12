import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Star,
  Mail,
  MoreVertical,
  X,
  Paperclip,
  Download
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

const MailInbox = () => {
  const [emails, setEmails] = useState([]);

  useEffect(() => {
    const loadData = () => {
      const stored = JSON.parse(localStorage.getItem('emails') || '[]');
      setEmails(stored);
      const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
      setMembers(storedMembers);
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const [members, setMembers] = useState([]);

  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch current user
  const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
  const userName = userProfile.name;

  // Filter only emails in "inbox" that are for the current user
  const filteredEmails = emails.filter(email => {
    const matchesSearch = email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.from.name.toLowerCase().includes(searchQuery.toLowerCase());
    const isForMe = email.to?.some(u => u.name === userName);
    return matchesSearch && isForMe;
  });

  const toggleStar = (emailId) => {
    const updated = emails.map(e => e.id === emailId ? { ...e, starred: !e.starred } : e);
    setEmails(updated);
    localStorage.setItem('emails', JSON.stringify(updated));
  };

  const markAsRead = (emailId) => {
    const updated = emails.map(e => e.id === emailId ? { ...e, read: true } : e);
    setEmails(updated);
    localStorage.setItem('emails', JSON.stringify(updated));
  };

  const handleEmailClick = (email) => {
    setSelectedEmail(email);
    markAsRead(email.id);
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Inbox</h1>
          <p className="text-text-muted">Your primary messages</p>
        </div>
        <Link
          to="/mail/compose"
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold text-sm flex items-center gap-2"
        >
          <Mail className="w-5 h-5" />
          Compose
        </Link>
      </div>

      {/* Main Container - Removed Folders Sidebar */}
      <div className="glass-panel rounded-xl overflow-hidden">
        {/* Search Bar */}
        <div className="p-4 border-b border-navy-700">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-text-muted" />
            <input
              type="text"
              placeholder="Search in Inbox..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-navy-600 border border-navy-700 rounded-lg pl-10 pr-4 py-2 text-text-main placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Email List */}
        <div className="divide-y divide-navy-700/50">
          {filteredEmails.length === 0 ? (
            <div className="p-8 text-center text-text-muted">
              No emails found in your inbox.
            </div>
          ) : (
            filteredEmails.map((email) => (
              <div
                key={email.id}
                onClick={() => handleEmailClick(email)}
                className={`p-4 cursor-pointer hover:bg-navy-700/30 transition-colors ${!email.read ? 'bg-blue-600/5' : ''
                  } ${selectedEmail?.id === email.id ? 'bg-navy-700/50' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full overflow-hidden ${email.from.color} flex items-center justify-center text-white font-bold border border-white/10`}>
                    {(() => {
                      const sender = members.find(m => m.email === email.from.email);
                      return sender?.photo ? (
                        <img src={sender.photo} alt={sender.name} className="w-full h-full object-cover" />
                      ) : (
                        email.from.avatar
                      );
                    })()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-medium ${!email.read ? 'text-text-bright' : 'text-text-main'}`}>
                        {email.from.name}
                      </span>
                      <span className="text-xs text-text-muted">
                        {format(parseISO(email.time), 'MMM dd')}
                      </span>
                    </div>
                    <p className={`text-sm truncate ${!email.read ? 'text-text-bright font-medium' : 'text-text-muted'}`}>
                      {email.subject}
                    </p>
                    <p className="text-xs text-text-muted truncate mt-1">
                      {email.preview}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleStar(email.id); }}
                      className={`p-1 ${email.starred ? 'text-yellow-500' : 'text-text-muted hover:text-yellow-500'}`}
                    >
                      <Star className={`w-4 h-4 ${email.starred ? 'fill-current' : ''}`} />
                    </button>
                    {!email.read && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Popup Modal for Reading Email */}
      {selectedEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-opacity">
          <div className="bg-navy-800 border border-navy-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-navy-700 bg-navy-900/30">
              <h2 className="text-sm font-semibold text-text-muted tracking-wider uppercase">Reading Message</h2>
              <button
                onClick={() => setSelectedEmail(null)}
                className="p-2 text-text-muted hover:text-text-bright rounded-lg hover:bg-navy-700 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto">
              <div className="space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b border-navy-700/80">
                  <div className={`w-14 h-14 rounded-full overflow-hidden ${selectedEmail.from.color} flex items-center justify-center text-white font-bold text-lg shadow-lg border border-white/10`}>
                    {(() => {
                      const sender = members.find(m => m.email === selectedEmail.from.email);
                      return sender?.photo ? (
                        <img src={sender.photo} alt={sender.name} className="w-full h-full object-cover" />
                      ) : (
                        selectedEmail.from.avatar
                      );
                    })()}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-text-bright font-semibold text-lg">{selectedEmail.from.name}</h3>
                    <p className="text-sm text-text-muted">{selectedEmail.from.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-text-main font-medium">
                      {format(parseISO(selectedEmail.time), 'MMMM dd, yyyy')}
                    </p>
                    <p className="text-xs text-text-muted mt-1">
                      {format(parseISO(selectedEmail.time), 'h:mm a')}
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-text-bright mb-6 leading-tight">
                    {selectedEmail.subject}
                  </h2>
                </div>

                <div className="text-text-main leading-relaxed space-y-4 text-[15px]">
                  <p>{selectedEmail.preview}</p>
                  <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
                </div>

                {/* Mail Attachments */}
                {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                  <div className="pt-6 border-t border-navy-700/50">
                    <h4 className="text-sm font-semibold text-text-bright mb-4 flex items-center gap-2">
                      <Paperclip className="w-4 h-4 text-text-muted" />
                      Attachments ({selectedEmail.attachments.length})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedEmail.attachments.map(file => (
                        <div key={file.id} className="flex items-center justify-between p-3 bg-navy-900/40 border border-navy-700/50 rounded-xl group hover:border-blue-500/50 transition-colors">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-navy-700 flex items-center justify-center text-text-muted">
                              <Paperclip className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs text-text-bright font-medium truncate">{file.name}</p>
                              <p className="text-[10px] text-text-muted">{file.size}</p>
                            </div>
                          </div>
                          <button className="p-2 text-text-muted hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="text-text-main pt-4">
                  <p>Best regards,<br />{selectedEmail.from.name}</p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-navy-700 bg-navy-900/50 flex gap-3 justify-end items-center">
              <button
                onClick={(e) => { e.stopPropagation(); toggleStar(selectedEmail.id); }}
                className={`p-2.5 rounded-lg border border-navy-700 transition-colors ${selectedEmail.starred ? 'bg-yellow-500/10 border-yellow-500/50 text-yellow-500' : 'hover:bg-navy-700 text-text-muted'}`}
                title={selectedEmail.starred ? "Unstar" : "Star"}
              >
                <Star className={`w-5 h-5 ${selectedEmail.starred ? 'fill-current' : ''}`} />
              </button>
              <button title="Options" className="px-5 py-2.5 border border-navy-700 hover:bg-navy-700 rounded-lg text-text-bright text-sm font-medium transition-colors flex items-center gap-2">
                <MoreVertical className="w-4 h-4" />
                More
              </button>
              <button className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-bold shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Reply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MailInbox;
