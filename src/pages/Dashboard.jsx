import { Link } from 'react-router-dom';
import { Lightbulb, Plus, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { parseISO, format, isToday, isSameMonth, eachDayOfInterval, startOfMonth, endOfMonth, isSameDay, addMonths, subMonths } from 'date-fns';

const SuggestionModal = ({ isOpen, onClose, onSave, members = [], userProfile = {} }) => {
    const [formData, setFormData] = useState({ title: '', description: '', recipient: 'Everyone' });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-opacity">
            <div className="bg-navy-800 border border-navy-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-left">
                <div className="flex items-center justify-between p-6 border-b border-navy-700 text-left">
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
                <form onSubmit={(e) => { e.preventDefault(); onSave(formData); onClose(); setFormData({ title: '', description: '', recipient: 'Everyone' }); }} className="p-6 space-y-4 text-left">
                    <div>
                        <label className="block text-sm font-medium text-text-muted mb-2 font-semibold lowercase tracking-widest text-[10px]">Title</label>
                        <input
                            type="text"
                            required
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-text-muted/50"
                            placeholder="What's your suggestion?"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-muted mb-2 font-semibold lowercase tracking-widest text-[10px]">Description</label>
                        <textarea
                            required
                            rows={4}
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all placeholder:text-text-muted/50"
                            placeholder="Provide more details..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-muted mb-2 font-semibold lowercase tracking-widest text-[10px]">Suggest To</label>
                        <select
                            value={formData.recipient}
                            onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
                            className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-3 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                        >
                            <option value="Everyone">Everyone (All Admins)</option>
                            {members && members.filter(m => m.name !== userProfile.name).map(m => (
                                <option key={m.id} value={m.name}>{m.name} ({m.role})</option>
                            ))}
                        </select>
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

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [emails, setEmails] = useState([]);
    const [events, setEvents] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [userProfile, setUserProfile] = useState({ role: 'Admin', name: 'Admin User' });
    const [members, setMembers] = useState([]);


    useEffect(() => {
        const loadData = () => {
            setTasks(JSON.parse(localStorage.getItem('tasks') || '[]'));
            setEmails(JSON.parse(localStorage.getItem('emails') || '[]'));
            setEvents(JSON.parse(localStorage.getItem('events') || '[]'));
            setSuggestions(JSON.parse(localStorage.getItem('suggestions') || '[]'));
            setUserProfile(JSON.parse(localStorage.getItem('user_profile') || '{"role": "Admin", "name": "Admin User"}'));
            setMembers(JSON.parse(localStorage.getItem('team_members') || '[]'));
        };

        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
    }, []);

    const isAdmin = userProfile.role === 'Admin';

    const [currentMonth, setCurrentMonth] = useState(new Date());

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const myTasks = isAdmin ? tasks : tasks.filter(t => t.assignee?.name === userProfile.name || t.createdBy === userProfile.name);
    const myEmails = isAdmin ? emails : emails.filter(e => e.to?.some(u => u.name === userProfile.name) || e.from?.name === userProfile.name);

    const completedTasks = myTasks.filter(t => t.status === 'done').length;
    const inProgressTasks = myTasks.filter(t => t.status === 'in-progress').length;
    const pendingTasks = myTasks.filter(t => t.status === 'todo').length;
    const overdueTasks = myTasks.filter(t => {
        if (!t.dueDate) return false;
        const due = new Date(t.dueDate);
        return due < new Date() && t.status !== 'done';
    }).length;
    const totalTasks = myTasks.length;

    // Actual Stats Calculations
    const lastWeekStamp = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const twoWeeksAgoStamp = Date.now() - 14 * 24 * 60 * 60 * 1000;

    const tasksThisWeek = myTasks.filter(t => t.createdAt && new Date(t.createdAt).getTime() > lastWeekStamp).length;
    const tasksLastWeek = myTasks.filter(t => t.createdAt && new Date(t.createdAt).getTime() <= lastWeekStamp && new Date(t.createdAt).getTime() > twoWeeksAgoStamp).length;

    let taskGrowth = 0;
    if (tasksLastWeek > 0) {
        taskGrowth = Math.round(((tasksThisWeek - tasksLastWeek) / tasksLastWeek) * 100);
    } else if (tasksThisWeek > 0) {
        taskGrowth = 100;
    }

    const membersThisWeek = members.filter(m => m.id > lastWeekStamp).length;

    const completedPct = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const inProgressPct = totalTasks ? Math.round((inProgressTasks / totalTasks) * 100) : 0;
    const pendingPct = totalTasks ? Math.round((pendingTasks / totalTasks) * 100) : 0;
    const overduePct = totalTasks ? Math.round((overdueTasks / totalTasks) * 100) : 0;
    const unreadCount = emails.filter(e => e.to?.some(u => u.name === userProfile.name) && !e.read).length;

    const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });

    const upcomingTasks = tasks
        .filter(t => t.dueDate && t.status !== 'done' && new Date(t.dueDate) >= new Date().setHours(0, 0, 0, 0))
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    if (userProfile.role === 'Guest') {
        return <GuestDashboard suggestions={suggestions} setSuggestions={setSuggestions} userProfile={userProfile} tasks={tasks} members={members} />;
    }

    if (!isAdmin) {
        return <StaffDashboard tasks={tasks} emails={emails} suggestions={suggestions} setSuggestions={setSuggestions} userProfile={userProfile} members={members} />;
    }

    const newGuestSuggestions = suggestions.filter(s => s.status === 'pending');

    const handleSuggestionStatus = (id, newStatus) => {
        const updated = suggestions.map(s => s.id === id ? { ...s, status: newStatus } : s);
        setSuggestions(updated);
        localStorage.setItem('suggestions', JSON.stringify(updated));

        if (newStatus === 'approved') {
            const approvedSuggestion = suggestions.find(s => s.id === id);
            if (approvedSuggestion) {
                const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
                const components_members = JSON.parse(localStorage.getItem('team_members') || '[]');
                const defaultAssignee = components_members.find(m => m.role === 'Admin') || components_members[0] || null;

                const newTask = {
                    id: `TSK-${String(allTasks.length + 1).padStart(3, '0')}`,
                    title: approvedSuggestion.title,
                    description: approvedSuggestion.description,
                    status: 'todo',
                    priority: 'medium',
                    assignee: defaultAssignee,
                    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    attachments: [],
                    subtasks: [],
                    starred: false,
                    createdAt: new Date().toISOString(),
                    createdBy: userProfile.name,
                    isDraft: false
                };

                const updatedTasks = [...allTasks, newTask];
                localStorage.setItem('tasks', JSON.stringify(updatedTasks));
                window.dispatchEvent(new Event('storage'));
            }
        }
    };


    return (
        <div className="space-y-8">
            {/* BEGIN: Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-bright tracking-tight">Welcome back, {userProfile.name}</h1>
                    <p className="text-text-muted mt-1">Here's what's happening with your projects today.</p>
                </div>
                <div className="flex gap-4">
                    <Link to="/mail/compose"
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-navy-700 bg-navy-600 hover:bg-navy-700 transition-colors text-text-bright font-medium text-sm">
                        <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                        Compose Mail
                    </Link>
                    <Link to="/tasks/create"
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-colors text-white font-bold text-sm">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                        Create Task
                    </Link>
                </div>
            </div>
            {/* END: Page Header */}
            {/* BEGIN: Dashboard Grid Layout */}
            <div className="grid grid-cols-12 gap-8">
                {/* LEFT COLUMN: Main Stats & Task Overview */}
                <div className="col-span-12 lg:col-span-8 space-y-8">
                    {/* BEGIN: Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Card 1 */}
                        <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl relative overflow-hidden group hover:border-blue-500/50 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <p className="text-sm font-medium text-text-muted">Total Tasks</p>
                                <div className="p-2 bg-blue-600/10 rounded-lg text-blue-500">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-text-bright mb-1">{totalTasks}</h3>
                            <div className={`flex items-center gap-1 text-xs font-semibold ${taskGrowth >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d={taskGrowth >= 0 ? "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" : "M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6"} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                </svg>
                                {taskGrowth >= 0 ? `+${taskGrowth}%` : `${taskGrowth}%`} from last week
                            </div>
                        </div>
                        {/* Card 2 */}
                        <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl relative overflow-hidden group hover:border-emerald-500/50 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <p className="text-sm font-medium text-text-muted">Completed</p>
                                <div className="p-2 bg-emerald-600/10 rounded-lg text-emerald-500">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-text-bright mb-1">{completedTasks}</h3>
                            <div className="flex items-center gap-1 text-emerald-500 text-xs font-semibold">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                </svg>
                                {completedPct}% completion rate
                            </div>
                        </div>
                        {/* Card 3 */}
                        <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl relative overflow-hidden group hover:border-orange-500/50 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <p className="text-sm font-medium text-text-muted">In Progress</p>
                                <div className="p-2 bg-orange-600/10 rounded-lg text-orange-500">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-text-bright mb-1">{inProgressTasks}</h3>
                            <div className="flex items-center gap-1 text-text-muted text-xs font-semibold">
                                {inProgressTasks > 0 ? "Active workflow" : "No active tasks"}
                            </div>
                        </div>
                        {/* Card 4 */}
                        <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl relative overflow-hidden group hover:border-indigo-500/50 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <p className="text-sm font-medium text-text-muted">Team Members</p>
                                <div className="p-2 bg-indigo-600/10 rounded-lg text-indigo-500">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-text-bright mb-1">{members.length}</h3>
                            <div className="flex items-center gap-1 text-indigo-400 text-xs font-semibold">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                </svg>
                                {membersThisWeek} joined this week
                            </div>
                        </div>
                    </div>
                    {/* END: Summary Cards */}
                    {/* BEGIN: Task Overview Section */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl p-8" data-purpose="task-overview">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-xl font-bold text-text-bright">Task Overview</h2>
                                <p className="text-sm text-text-muted">Status breakdown and performance metrics.</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex bg-navy-700 p-1 rounded-lg">
                                    <button className="px-4 py-1 text-xs font-bold text-text-bright bg-navy-600 rounded-md">1W</button>
                                    <button className="px-4 py-1 text-xs font-medium text-text-muted hover:text-text-bright">1M</button>
                                    <button className="px-4 py-1 text-xs font-medium text-text-muted hover:text-text-bright">FY</button>
                                </div>
                                <button className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-text-main bg-navy-700 border border-navy-700 rounded-lg hover:border-navy-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                    Status
                                </button>
                                <button className="flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-text-main bg-navy-700 border border-navy-700 rounded-lg hover:border-navy-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                    Team
                                </button>
                            </div>
                        </div>
                        <div className="space-y-8">
                            {/* Completed Tasks Bar */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                        <span className="text-sm font-semibold text-text-bright">Completed Tasks</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="font-bold text-text-bright">{completedPct}%</span>
                                        <span className="text-text-muted ml-2">— {completedTasks} tasks</span>
                                    </div>
                                </div>
                                <div className="h-3 w-full bg-navy-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${completedPct}%` }}></div>
                                </div>
                            </div>
                            {/* In Progress Bar */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                        <span className="text-sm font-semibold text-text-bright">In Progress</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="font-bold text-text-bright">{inProgressPct}%</span>
                                        <span className="text-text-muted ml-2">— {inProgressTasks} tasks</span>
                                    </div>
                                </div>
                                <div className="h-3 w-full bg-navy-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${inProgressPct}%` }}></div>
                                </div>
                            </div>
                            {/* Pending Bar */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                                        <span className="text-sm font-semibold text-text-bright">Pending</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="font-bold text-text-bright">{pendingPct}%</span>
                                        <span className="text-text-muted ml-2">— {pendingTasks} tasks</span>
                                    </div>
                                </div>
                                <div className="h-3 w-full bg-navy-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-orange-500 rounded-full" style={{ width: `${pendingPct}%` }}></div>
                                </div>
                            </div>
                            {/* Overdue Bar */}
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                        <span className="text-sm font-semibold text-text-bright">Overdue</span>
                                    </div>
                                    <div className="text-sm">
                                        <span className="font-bold text-text-bright">{overduePct}%</span>
                                        <span className="text-text-muted ml-2">— {overdueTasks} tasks</span>
                                    </div>
                                </div>
                                <div className="h-3 w-full bg-navy-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-red-500 rounded-full" style={{ width: `${overduePct}%` }}></div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-8 pt-6 border-t border-navy-700 flex justify-center">
                            <Link to="/reports" className="text-blue-500 text-sm font-bold flex items-center gap-2 hover:underline">
                                Report
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                </svg>
                            </Link>
                        </div>
                    </section>
                    {/* END: Task Overview Section */}
                    {/* BEGIN: Recent Tasks Table */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden" data-purpose="recent-tasks">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <h2 className="text-xl font-bold text-text-bright">Recent Tasks</h2>
                            <Link className="text-blue-500 text-xs font-bold hover:underline" to="/tasks/all">VIEW ALL TASKS →</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-navy-600 text-[10px] uppercase font-bold text-text-muted tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3">Task</th>
                                        <th className="px-6 py-3">Assignee</th>
                                        <th className="px-6 py-3">Due</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy-700">
                                    {myTasks.slice(0, 5).map(task => (
                                        <tr key={task.id} className="hover:bg-navy-700/30 transition-colors">
                                            <td className="px-6 py-4 text-sm font-semibold text-text-bright">{task.title}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-7 h-7 rounded-full overflow-hidden ${task.assignee?.color || 'bg-navy-600'} flex items-center justify-center text-[10px] font-bold text-white border border-white/10`}>
                                                        {task.assignee?.photo ? (
                                                            <img src={task.assignee.photo} alt={task.assignee.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            task.assignee?.avatar || '?'
                                                        )}
                                                    </div>
                                                    <span className="text-sm text-text-main">{task.assignee?.name || 'Unassigned'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-text-muted">{task.dueDate ? format(parseISO(task.dueDate), 'MMM dd') : '-'}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full border ${task.status === 'done' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                    task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                                                        task.status === 'overdue' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                            'bg-orange-500/10 text-orange-500 border-orange-500/20'
                                                    }`}>
                                                    {task.status.replace('-', ' ')}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                    {/* END: Recent Tasks Table */}
                </div>
                {/* END LEFT COLUMN */}
                {/* RIGHT COLUMN: Calendar & Inbox */}
                <div className="col-span-12 lg:col-span-4 space-y-8">
                    {/* BEGIN: Calendar Widget */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl p-6" data-purpose="calendar">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-text-bright">{format(currentMonth, 'MMMM yyyy')}</h3>
                            <div className="flex gap-2 text-text-muted">
                                <button onClick={prevMonth} className="p-1 hover:text-text-bright"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg></button>
                                <button onClick={nextMonth} className="p-1 hover:text-text-bright"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path></svg></button>
                            </div>
                        </div>
                        <div className="grid grid-cols-7 gap-y-4 text-center">
                            {/* Day Labels */}
                            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                                <div key={day} className="text-[10px] font-bold text-text-muted uppercase">{day}</div>
                            ))}

                            {/* Empty cells for days before month starts */}
                            {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
                                <div key={`empty-${i}`} className="py-2 text-xs text-text-muted/30"></div>
                            ))}

                            {days.map((day, i) => {
                                const dateStr = format(day, 'yyyy-MM-dd');
                                const dayTasks = tasks.filter(t => t.dueDate && t.dueDate.startsWith(dateStr));
                                const isCurrent = isToday(day);

                                return (
                                    <div key={i} className={`py-2 text-xs relative flex flex-col items-center ${isCurrent ? 'w-8 h-8 flex items-center justify-center bg-blue-600 rounded-lg text-white font-bold mx-auto -mt-[6px]' : 'text-text-main'}`}>
                                        <span className={isCurrent ? '' : ''}>{format(day, 'd')}</span>
                                        {dayTasks.length > 0 && !isCurrent && (
                                            <span className={`w-1 h-1 rounded-full mt-1 ${dayTasks.some(t => t.status !== 'done') ? 'bg-orange-500' : 'bg-emerald-500'}`}></span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                    {/* END: Calendar Widget */}
                    {/* BEGIN: Inbox Widget */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl flex flex-col" data-purpose="inbox">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-bold text-text-bright uppercase tracking-tight">Inbox</h3>
                                {unreadCount > 0 && (
                                    <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>
                                )}
                            </div>
                            <Link className="text-blue-500 text-[10px] font-bold uppercase tracking-widest hover:underline border-l border-navy-700 pl-3 ml-1" to="/mail/inbox">View All</Link>
                        </div>
                        <div className="p-4 space-y-4">
                            {myEmails.slice(0, 4).map(email => (
                                <div key={email.id} className="flex gap-4 p-2 hover:bg-navy-700/30 rounded-xl transition-colors group cursor-pointer relative">
                                    {!email.read && <span className="absolute top-4 left-0 w-1 h-4 bg-blue-500 rounded-r-full"></span>}
                                    <div className={`w-10 h-10 rounded-full overflow-hidden ${email.from.color} flex-shrink-0 flex items-center justify-center text-xs font-bold text-white border border-white/10`}>
                                        {email.from.photo ? (
                                            <img src={email.from.photo} alt={email.from.name} className="w-full h-full object-cover" />
                                        ) : (
                                            email.from.avatar
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <h4 className="text-sm font-bold text-text-bright truncate">{email.from.name}</h4>
                                            <span className="text-[10px] text-text-muted">{format(parseISO(email.time), 'MMM dd')}</span>
                                        </div>
                                        <p className="text-[11px] font-semibold text-text-main mb-0.5 truncate">{email.subject}</p>
                                        <p className="text-[11px] text-text-muted truncate">{email.preview}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                    {/* END: Inbox Widget */}

                    {/* BEGIN: Deadlines Widget */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl flex flex-col mt-8" data-purpose="deadlines">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-bold text-text-bright uppercase tracking-tight">Deadlines</h3>
                            </div>
                            <span className="text-[10px] text-text-muted font-bold uppercase tracking-widest pl-3 border-l border-navy-700">Coming Up</span>
                        </div>
                        <div className="p-4 space-y-4">
                            {upcomingTasks.slice(0, 4).map(task => (
                                <div key={task.id} className="flex gap-4 p-2 hover:bg-navy-700/30 rounded-xl transition-colors group cursor-pointer relative">
                                    <div className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${task.status === 'in-progress' ? 'bg-blue-500' : 'bg-orange-500'}`}></div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start gap-2 mb-0.5">
                                            <h4 className="text-sm font-bold text-text-bright truncate">{task.title}</h4>
                                            <span className="bg-navy-700 text-text-muted text-[10px] font-bold px-2 py-0.5 rounded border border-navy-700/50 whitespace-nowrap">
                                                {format(parseISO(task.dueDate), 'MMM dd')}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-text-muted capitalize">Task</p>
                                    </div>
                                </div>
                            ))}
                            {upcomingTasks.length === 0 && (
                                <div className="text-center py-4 text-sm text-text-muted">No upcoming deadlines! 🎉</div>
                            )}
                        </div>
                        <div className="p-4 border-t border-navy-700 flex items-center justify-between">
                            <span className="text-[11px] text-text-muted font-medium tracking-tight">{upcomingTasks.length} TOTAL DEADLINES</span>
                            <Link className="text-blue-500 text-[10px] font-bold uppercase tracking-widest hover:underline" to="/tasks/all">View All →</Link>
                        </div>
                    </section>
                    {/* END: Deadlines Widget */}

                    {/* BEGIN: Guest Suggestions Widget */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl flex flex-col mt-8" data-purpose="guest-suggestions">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-bold text-text-bright uppercase tracking-tight">Guest Suggestions</h3>
                            </div>
                            <Link className="text-blue-500 text-[10px] font-bold uppercase tracking-widest hover:underline border-l border-navy-700 pl-3 ml-1" to="/suggestions">View All</Link>
                        </div>
                        <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
                            {newGuestSuggestions.map(suggestion => (
                                <div key={suggestion.id} className="bg-navy-600/30 border border-navy-700 rounded-xl p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="text-sm font-bold text-text-bright">{suggestion.title}</h4>
                                        <span className="text-[10px] text-text-muted">{suggestion.date}</span>
                                    </div>
                                    <p className="text-xs text-text-main mb-3 leading-relaxed">{suggestion.description}</p>
                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => handleSuggestionStatus(suggestion.id, 'approved')} className="px-3 py-1.5 text-xs font-semibold bg-emerald-600/20 text-emerald-500 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors">Approve</button>
                                        <button onClick={() => handleSuggestionStatus(suggestion.id, 'rejected')} className="px-3 py-1.5 text-xs font-semibold bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white rounded-lg transition-colors">Reject</button>
                                        <button onClick={() => handleSuggestionStatus(suggestion.id, 'ignored')} className="px-3 py-1.5 text-xs font-semibold bg-navy-600 text-text-muted hover:bg-navy-500 hover:text-text-bright rounded-lg transition-colors">Ignore</button>
                                    </div>
                                    <p className="text-[10px] text-text-muted mt-3">From: {suggestion.author} • To: <span className="text-blue-500 font-bold">{suggestion.recipient || 'Everyone'}</span></p>
                                </div>
                            ))}
                            {newGuestSuggestions.length === 0 && (
                                <p className="text-center text-sm text-text-muted py-8 px-4 bg-navy-600/20 rounded-xl">No pending suggestions.</p>
                            )}
                        </div>
                        <div className="p-4 border-t border-navy-700">
                            <p className="text-[10px] text-text-muted text-center italic">Only pending suggestions are shown here</p>
                        </div>
                    </section>
                    {/* END: Guest Suggestions Widget */}


                </div>
                {/* END RIGHT COLUMN */}
            </div>
        </div>
    );
};

const StaffDashboard = ({ tasks, emails, suggestions, setSuggestions, userProfile, members }) => {
    const isAdmin = userProfile.role === 'Admin';
    const assignedToMe = tasks.filter(t => t.assignee?.name === userProfile.name);
    const assignedByMe = tasks.filter(t => t.createdBy === userProfile.name);
    const mySuggestions = suggestions.filter(s => s.author === userProfile.name);

    const queryParams = new URLSearchParams(window.location.search);
    const [isModalOpen, setIsModalOpen] = useState(queryParams.get('suggest') === 'true');

    useEffect(() => {
        if (queryParams.get('suggest') === 'true') {
            setIsModalOpen(true);
            window.history.replaceState(null, '', window.location.pathname);
        }
    }, []);

    const pendingTasks = assignedToMe.filter(t => t.status === 'todo' || t.status === 'in-progress');
    const completedTasks = assignedToMe.filter(t => t.status === 'done');
    const newGuestSuggestions = suggestions.filter(s =>
        s.status === 'pending' &&
        (s.recipient === 'Everyone' || s.recipient === userProfile.name)
    );

    const handleSuggestionStatus = (id, newStatus) => {
        const updated = suggestions.map(s => s.id === id ? { ...s, status: newStatus } : s);
        setSuggestions(updated);
        localStorage.setItem('suggestions', JSON.stringify(updated));

        if (newStatus === 'approved') {
            const approvedSuggestion = suggestions.find(s => s.id === id);
            if (approvedSuggestion) {
                const allTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
                const components_members = JSON.parse(localStorage.getItem('team_members') || '[]');
                const defaultAssignee = components_members.find(m => m.role === 'Admin') || components_members[0] || null;

                const newTask = {
                    id: `TSK-${String(allTasks.length + 1).padStart(3, '0')}`,
                    title: approvedSuggestion.title,
                    description: approvedSuggestion.description,
                    status: 'todo',
                    priority: 'medium',
                    assignee: defaultAssignee,
                    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    attachments: [],
                    subtasks: [],
                    starred: false,
                    createdAt: new Date().toISOString(),
                    createdBy: userProfile.name,
                    isDraft: false
                };

                const updatedTasks = [...allTasks, newTask];
                localStorage.setItem('tasks', JSON.stringify(updatedTasks));
                window.dispatchEvent(new Event('storage'));
            }
        }
    };

    return (
        <div className="space-y-8">
            <SuggestionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                members={members}
                userProfile={userProfile}
                onSave={(data) => {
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
                }}
            />
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-bright tracking-tight">Welcome back, {userProfile.name}</h1>
                    <p className="text-text-muted mt-1">Here is your {userProfile.role} dashboard overview.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 transition-colors font-bold text-sm border border-yellow-500/20"
                    >
                        <Lightbulb className="w-5 h-5" />
                        Make Suggestion
                    </button>
                    <Link to="/tasks/create" className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-colors text-white font-bold text-sm">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                        Create Task
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {/* Assigned To Me */}
                <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl group hover:border-blue-500/50 transition-all">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-medium text-text-muted">Assigned To Me</p>
                        <div className="p-2 bg-blue-600/10 rounded-lg text-blue-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-text-bright">{assignedToMe.length}</h3>
                </div>

                {/* Assigned By Me */}
                <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl group hover:border-purple-500/50 transition-all">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-medium text-text-muted">Assigned By Me</p>
                        <div className="p-2 bg-purple-600/10 rounded-lg text-purple-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-text-bright">{assignedByMe.length}</h3>
                </div>

                {/* Pending */}
                <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl group hover:border-orange-500/50 transition-all">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-medium text-text-muted">Pending Tasks</p>
                        <div className="p-2 bg-orange-600/10 rounded-lg text-orange-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-text-bright">{pendingTasks.length}</h3>
                </div>

                {/* Completed */}
                <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl group hover:border-emerald-500/50 transition-all">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-medium text-text-muted">Completed</p>
                        <div className="p-2 bg-emerald-600/10 rounded-lg text-emerald-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-text-bright">{completedTasks.length}</h3>
                </div>

                {/* Suggestions */}
                <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl group hover:border-yellow-500/50 transition-all">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-medium text-text-muted">New Suggestions</p>
                        <div className="p-2 bg-yellow-600/10 rounded-lg text-yellow-500">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                        </div>
                    </div>
                    <h3 className="text-2xl font-bold text-text-bright">{newGuestSuggestions.length}</h3>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-8 space-y-8">
                    {/* My Tasks */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <h2 className="text-xl font-bold text-text-bright">My Tasks</h2>
                            <Link className="text-blue-500 text-xs font-bold hover:underline" to="/tasks/my-tasks">VIEW ALL →</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-navy-600 text-[10px] uppercase font-bold text-text-muted tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3">Task</th>
                                        <th className="px-6 py-3">Assigned By</th>
                                        <th className="px-6 py-3">Due</th>
                                        <th className="px-6 py-3">Priority</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy-700">
                                    {assignedToMe.slice(0, 5).map(task => (
                                        <tr key={task.id} className="hover:bg-navy-700/30 transition-colors">
                                            <td className="px-6 py-4 text-sm font-semibold text-text-bright"><Link to={`/tasks/${task.id}`} className="hover:text-blue-400">{task.title}</Link></td>
                                            <td className="px-6 py-4 text-sm text-text-muted">{task.createdBy || 'Admin'}</td>
                                            <td className="px-6 py-4 text-sm text-text-muted">{task.dueDate ? format(parseISO(task.dueDate), 'MMM dd') : '-'}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold whitespace-nowrap capitalize ${task.priority === 'urgent' ? 'bg-red-500/10 text-red-500' : task.priority === 'high' ? 'bg-orange-500/10 text-orange-500' : task.priority === 'medium' ? 'bg-blue-500/10 text-blue-500' : 'bg-green-500/10 text-green-500'}`}>
                                                    {task.priority || 'medium'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full border ${task.status === 'done' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'}`}>
                                                    {task.status.replace('-', ' ')}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {assignedToMe.length === 0 && <tr><td colSpan="5" className="px-6 py-8 text-center text-sm text-text-muted">No tasks assigned to you.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Assigned By Me */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <h2 className="text-xl font-bold text-text-bright">Tasks Assigned By Me</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-navy-600 text-[10px] uppercase font-bold text-text-muted tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3">Task</th>
                                        <th className="px-6 py-3">Assigned To</th>
                                        <th className="px-6 py-3">Due</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy-700">
                                    {assignedByMe.slice(0, 5).map(task => (
                                        <tr key={task.id} className="hover:bg-navy-700/30 transition-colors">
                                            <td className="px-6 py-4 text-sm font-semibold text-text-bright"><Link to={`/tasks/${task.id}`} className="hover:text-blue-400">{task.title}</Link></td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-6 h-6 rounded-full overflow-hidden ${task.assignee?.color || 'bg-navy-600'} flex items-center justify-center text-[10px] font-bold text-white border border-white/10`}>
                                                        {task.assignee?.photo ? (
                                                            <img src={task.assignee.photo} alt={task.assignee.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            task.assignee?.avatar || '?'
                                                        )}
                                                    </div>
                                                    <span className="text-sm text-text-main">{task.assignee?.name || 'Unassigned'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-text-muted">{task.dueDate ? format(parseISO(task.dueDate), 'MMM dd') : '-'}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full border ${task.status === 'done' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : task.status === 'in-progress' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'}`}>
                                                    {task.status.replace('-', ' ')}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {assignedByMe.length === 0 && <tr><td colSpan="4" className="px-6 py-8 text-center text-sm text-text-muted">You haven't assigned any tasks yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>

                {/* Right Column: Guest Suggestions & Activity */}
                <div className="col-span-12 lg:col-span-4 space-y-8">
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl flex flex-col">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <h3 className="text-lg font-bold text-text-bright">Guest Suggestions</h3>
                            <Link to="/suggestions" className="text-blue-500 text-xs font-bold hover:underline">View All</Link>
                        </div>
                        <div className="p-4 space-y-4 max-h-[600px] overflow-y-auto">
                            {newGuestSuggestions.map(suggestion => (
                                <div key={suggestion.id} className="bg-navy-600/30 border border-navy-700 rounded-xl p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="text-sm font-bold text-text-bright">{suggestion.title}</h4>
                                        <span className="text-[10px] text-text-muted">{suggestion.date}</span>
                                    </div>
                                    <p className="text-xs text-text-main mb-3">{suggestion.description}</p>
                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => handleSuggestionStatus(suggestion.id, 'approved')} className="px-3 py-1.5 text-xs font-semibold bg-emerald-600/20 text-emerald-500 hover:bg-emerald-600 hover:text-white rounded-lg transition-colors">Approve</button>
                                        <button onClick={() => handleSuggestionStatus(suggestion.id, 'rejected')} className="px-3 py-1.5 text-xs font-semibold bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white rounded-lg transition-colors">Reject</button>
                                        <button onClick={() => handleSuggestionStatus(suggestion.id, 'ignored')} className="px-3 py-1.5 text-xs font-semibold bg-navy-600 text-text-muted hover:bg-navy-500 hover:text-text-bright rounded-lg transition-colors">Ignore</button>
                                    </div>
                                    <p className="text-[10px] text-text-muted mt-3">From: {suggestion.author} • To: <span className="text-blue-500 font-bold">{suggestion.recipient || 'Everyone'}</span></p>
                                </div>
                            ))}
                            {newGuestSuggestions.length === 0 && <p className="text-center text-sm text-text-muted py-8">No pending suggestions for you.</p>}
                        </div>
                    </section>

                    {/* My Suggestions */}
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden shadow-sm">
                        <div className="p-6 flex items-center justify-between border-b border-navy-700">
                            <h3 className="text-lg font-bold text-text-bright">My Suggestions</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-navy-600 text-[10px] uppercase font-bold text-text-muted tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3">Title</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy-700">
                                    {mySuggestions.slice(0, 5).map(s => (
                                        <tr key={s.id} className="hover:bg-navy-700/30 transition-colors">
                                            <td className="px-6 py-4 text-sm font-semibold text-text-bright">{s.title}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase ${s.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : s.status === 'rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'}`}>
                                                    {s.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {mySuggestions.length === 0 && <tr><td colSpan="2" className="px-6 py-8 text-center text-sm text-text-muted">No suggestions made yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};
const GuestDashboard = ({ suggestions, setSuggestions, userProfile, tasks, members }) => {
    const mySuggestions = suggestions.filter(s => s.author === userProfile.name);
    const assignedTasks = tasks.filter(t => t.assignee?.name === userProfile.name);

    const pending = mySuggestions.filter(s => s.status === 'pending').length;
    const taskCount = assignedTasks.length;

    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSubmitFromModal = (data) => {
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

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-bright tracking-tight">Welcome back, {userProfile.name}</h1>
                    <p className="text-text-muted mt-1">Track your assigned tasks and manage your suggestions.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 transition-colors font-bold text-sm border border-yellow-500/20"
                >
                    <Lightbulb className="w-5 h-5" />
                    Make Suggestion
                </button>
            </div>

            <SuggestionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSubmitFromModal}
                members={members}
                userProfile={userProfile}
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl group hover:border-blue-500/50 transition-all">
                    <p className="text-sm font-medium text-text-muted mb-2">Tasks Assigned to Me</p>
                    <h3 className="text-2xl font-bold text-blue-500">{taskCount}</h3>
                </div>
                <div className="bg-navy-800 border border-navy-700 p-5 rounded-2xl group hover:border-orange-500/50 transition-all">
                    <p className="text-sm font-medium text-text-muted mb-2">Pending Suggestions</p>
                    <h3 className="text-2xl font-bold text-orange-500">{pending}</h3>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8">
                {/* Tasks Section */}
                <div className="col-span-12 lg:col-span-8 space-y-8">
                    <section className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-navy-700 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-text-bright">Tasks Assigned to Me</h2>
                            <Link to="/tasks/my-tasks" className="text-blue-500 text-xs font-bold hover:underline">VIEW ALL →</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-navy-600 text-[10px] uppercase font-bold text-text-muted tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3">Task</th>
                                        <th className="px-6 py-3">Due Date</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy-700">
                                    {assignedTasks.slice(0, 5).map(t => (
                                        <tr key={t.id} className="hover:bg-navy-700/30 transition-colors">
                                            <td className="px-6 py-4 text-sm font-semibold text-text-bright">{t.title}</td>
                                            <td className="px-6 py-4 text-sm text-text-muted">{t.dueDate}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase ${t.status === 'done' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                    'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                                    }`}>
                                                    {t.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {assignedTasks.length === 0 && <tr><td colSpan="3" className="px-6 py-8 text-center text-sm text-text-muted">No tasks assigned to you.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-navy-700">
                            <h2 className="text-xl font-bold text-text-bright">My Suggestions</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-navy-600 text-[10px] uppercase font-bold text-text-muted tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3">Title</th>
                                        <th className="px-6 py-3">Date</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-navy-700">
                                    {mySuggestions.slice(0, 5).map(s => (
                                        <tr key={s.id} className="hover:bg-navy-700/30 transition-colors">
                                            <td className="px-6 py-4 text-sm font-semibold text-text-bright">{s.title}</td>
                                            <td className="px-6 py-4 text-sm text-text-muted">{s.date}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase ${s.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                                                    s.status === 'pending' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                                                        s.status === 'rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                                            'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                                    }`}>
                                                    {s.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {mySuggestions.length === 0 && <tr><td colSpan="3" className="px-6 py-8 text-center text-sm text-text-muted">No suggestions yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>


            </div>
        </div>
    );
};

export default Dashboard;
