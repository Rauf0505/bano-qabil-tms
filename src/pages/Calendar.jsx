import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon, Clock, Tag, Trash2, Users } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, parseISO, startOfWeek, endOfWeek } from 'date-fns';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [userProfile] = useState(() => JSON.parse(localStorage.getItem('user_profile') || '{"role": "Guest", "name": "Unknown User"}'));
  const [selectedDate, setSelectedDate] = useState(new Date());

  const isAdmin = userProfile.role === 'Admin';

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    type: 'meeting',
    description: '',
    time: '12:00',
    color: 'bg-blue-500',
    recipient: 'Everyone' // Everyone, Admin, Trainer, Staff
  });

  useEffect(() => {
    // Purge old events if they don't have recipient data (satisfies "remove all data other than task")
    const storedEvents = JSON.parse(localStorage.getItem('events') || '[]');
    const cleanedEvents = storedEvents.filter(e => e.recipient); // Only keep new-style events
    setEvents(cleanedEvents);
    localStorage.setItem('events', JSON.stringify(cleanedEvents));

    const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    setTasks(storedTasks);

    const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
    setMembers(storedMembers);
  }, []);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getItemsForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');

    // Filter tasks (Standard visibility logic)
    const dayTasks = tasks.filter(t =>
      t.dueDate && t.dueDate.startsWith(dateStr) &&
      (isAdmin || t.assignee?.name === userProfile.name || t.createdBy === userProfile.name)
    ).map(t => ({
      ...t,
      type: 'task',
      color: t.priority === 'urgent' ? 'bg-red-500' : t.priority === 'high' ? 'bg-orange-500' : 'bg-blue-500'
    }));

    // Filter events based on recipients
    const dayEvents = events.filter(e => {
      const isCorrectDate = e.date === dateStr;
      if (!isCorrectDate) return false;

      // Creator see their own events
      if (e.createdBy === userProfile.name) return true;

      // Visibility logic
      if (e.recipient === 'Everyone') return true;
      if (e.recipient === 'Admin' && isAdmin) return true;
      if (e.recipient === userProfile.role) return true;

      return false;
    }).map(e => ({ ...e, isEvent: true }));

    return [...dayTasks, ...dayEvents];
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    const eventToAdd = {
      id: Date.now(),
      ...newEvent,
      date: format(selectedDate, 'yyyy-MM-dd'),
      createdBy: userProfile.name,
      createdAt: new Date().toISOString()
    };

    const updatedEvents = [...events, eventToAdd];
    setEvents(updatedEvents);
    localStorage.setItem('events', JSON.stringify(updatedEvents));
    setShowAddModal(false);
    setNewEvent({ title: '', type: 'meeting', description: '', time: '12:00', color: 'bg-blue-500', recipient: 'Everyone' });
  };

  const handleDeleteEvent = (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      const updated = events.filter(e => e.id !== id);
      setEvents(updated);
      localStorage.setItem('events', JSON.stringify(updated));
    }
  };

  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));

  const selectedItems = getItemsForDate(selectedDate);

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Calendar</h1>
          <p className="text-text-muted">Integrated schedule and task deadlines</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
          >
            <Plus className="w-5 h-5" />
            Add Event
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-text-bright flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-blue-500" />
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <div className="flex items-center gap-2 bg-navy-600/50 p-1 rounded-xl border border-navy-700">
              <button onClick={prevMonth} className="p-2 hover:bg-navy-700 rounded-lg transition-colors text-text-muted hover:text-text-bright">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1 text-xs font-bold text-text-muted hover:text-blue-500 transition-colors">Today</button>
              <button onClick={nextMonth} className="p-2 hover:bg-navy-700 rounded-lg transition-colors text-text-muted hover:text-text-bright">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-navy-700 rounded-xl border border-navy-700 overflow-hidden">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="bg-navy-800 py-3 text-center text-[10px] font-bold text-text-muted uppercase tracking-widest">
                {day}
              </div>
            ))}

            {days.map((day, i) => {
              const items = getItemsForDate(day);
              const isSelected = isSameDay(day, selectedDate);
              const isCurrMonth = isSameMonth(day, currentDate);
              const isTday = isToday(day);

              return (
                <div
                  key={i}
                  onClick={() => setSelectedDate(day)}
                  className={`min-h-[100px] p-2 bg-navy-800 transition-all cursor-pointer group relative ${isSelected ? 'ring-2 ring-inset ring-blue-500 bg-blue-500/5' : 'hover:bg-navy-700/50'
                    } ${!isCurrMonth ? 'opacity-30' : ''}`}
                >
                  <span className={`text-sm font-bold ${isTday ? 'bg-blue-600 text-white w-7 h-7 flex items-center justify-center rounded-lg shadow-lg shadow-blue-500/40' :
                    isSelected ? 'text-blue-500' : 'text-text-main'
                    }`}>
                    {format(day, 'd')}
                  </span>

                  <div className="mt-2 space-y-1">
                    {items.slice(0, 3).map((item, idx) => (
                      <div
                        key={idx}
                        className={`text-[9px] px-1.5 py-0.5 rounded-md truncate font-bold text-white shadow-sm ${item.color || 'bg-navy-600'} opacity-90 group-hover:opacity-100 transition-opacity`}
                        title={item.title}
                      >
                        {item.title}
                      </div>
                    ))}
                    {items.length > 3 && (
                      <p className="text-[9px] text-text-muted font-bold pl-1">+{items.length - 3} more</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar - Daily Agenda */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-text-bright">Schedule</h3>
              <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded-lg">
                {format(selectedDate, 'MMM dd')}
              </span>
            </div>

            <div className="space-y-4">
              {selectedItems.length > 0 ? (
                selectedItems.map((item, idx) => (
                  <div key={idx} className="group relative flex gap-4 p-4 bg-navy-600/30 rounded-2xl border border-navy-700/50 hover:border-blue-500/50 transition-all">
                    <div className={`w-1 flex-shrink-0 rounded-full ${item.color || 'bg-blue-500'}`}></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${item.isEvent ? 'text-purple-500' : 'text-orange-500'}`}>
                          {item.isEvent ? 'Event' : 'Task'}
                        </span>
                        <div className="flex items-center gap-2">
                          {item.time && <span className="text-[10px] text-text-muted font-bold">{item.time}</span>}
                          {item.isEvent && (isAdmin || item.createdBy === userProfile.name) && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteEvent(item.id); }}
                              className="text-text-muted hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <h4 className="text-sm font-bold text-text-bright truncate mb-1">{item.title}</h4>
                      <p className="text-xs text-text-muted line-clamp-2">{item.description || 'No additional details.'}</p>
                      {item.recipient && item.recipient !== 'Everyone' && (
                        <div className="mt-2 flex items-center gap-1 text-[9px] font-bold text-blue-500 bg-blue-500/10 w-fit px-1.5 py-0.5 rounded">
                          <Users className="w-2.5 h-2.5" />
                          {item.recipient} Only
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 bg-navy-600/20 rounded-2xl border border-dashed border-navy-700">
                  <div className="w-12 h-12 bg-navy-600 rounded-full flex items-center justify-center mx-auto mb-3 opacity-50">
                    <Clock className="w-6 h-6 text-text-muted" />
                  </div>
                  <p className="text-sm text-text-muted font-medium">Free day! No items scheduled.</p>
                </div>
              )}
            </div>
          </div>

          <div className="p-6 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl shadow-xl shadow-blue-500/10 text-white">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Calendar Tips
            </h4>
            <div className="space-y-2 opacity-90 text-[11px] leading-relaxed">
              <p>• Tasks appear automatically based on their due date.</p>
              <p>• Click any date to view appointments and deadlines.</p>
              <p>• Only Administrators can create general events.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-navy-800 border border-navy-700 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in duration-200">
            <div className="p-6 border-b border-navy-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-text-bright">New Event</h2>
                  <p className="text-xs text-text-muted">{format(selectedDate, 'MMMM dd, yyyy')}</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 text-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEvent} className="p-6 space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Event Title</label>
                <input
                  type="text"
                  required
                  value={newEvent.title}
                  onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full bg-navy-600 border border-navy-700 rounded-xl px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-text-muted/50"
                  placeholder="What's happening?"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Show To</label>
                  <select
                    value={newEvent.recipient}
                    onChange={e => setNewEvent({ ...newEvent, recipient: e.target.value })}
                    className="w-full bg-navy-600 border border-navy-700 rounded-xl px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                  >
                    <option value="Everyone">Everyone</option>
                    <option value="Admin">Admins Only</option>
                    <option value="Trainer">Trainers Only</option>
                    <option value="Staff">Staff Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Time</label>
                  <input
                    type="time"
                    value={newEvent.time}
                    onChange={e => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="w-full bg-navy-600 border border-navy-700 rounded-xl px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                  rows={3}
                  className="w-full bg-navy-600 border border-navy-700 rounded-xl px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none pb-12"
                  placeholder="More details (optional)..."
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/30 transition-all active:scale-95"
                >
                  Create Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
