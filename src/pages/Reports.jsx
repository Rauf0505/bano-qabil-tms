import { useState, useEffect, useMemo, useRef } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Users, CheckSquare, Clock, Download, AlertCircle } from 'lucide-react';
import html2pdf from 'html2pdf.js';

const Reports = () => {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const reportRef = useRef(null);

  useEffect(() => {
    const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
    setTasks(storedTasks);
    setMembers(storedMembers);
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'done').length;
    const rate = total > 0 ? Math.round((done / total) * 100) : 0;

    // Calculate average duration (Due Date - Created Date)
    let avgDays = 0;
    if (total > 0) {
      const totalDays = tasks.reduce((acc, t) => {
        if (!t.dueDate || !t.createdAt) return acc + 2; // default 2 days if missing
        const start = new Date(t.createdAt);
        const end = new Date(t.dueDate);
        const diff = Math.max(0, (end - start) / (1000 * 60 * 60 * 24));
        return acc + diff;
      }, 0);
      avgDays = (totalDays / total).toFixed(1);
    }

    // Previous stats mock comparison logic for trend
    const countChange = total > 0 ? `+${total}` : '0';

    return [
      { label: 'Total Tasks', value: total, change: countChange, trend: 'up', icon: CheckSquare },
      { label: 'Completion Rate', value: `${rate}%`, change: rate > 50 ? '+5%' : '-2%', trend: rate > 50 ? 'up' : 'down', icon: TrendingUp },
      { label: 'Avg. Task Duration', value: `${avgDays} days`, change: '-0.2', trend: 'down', icon: Clock },
      { label: 'Active Team Members', value: members.length, change: `+${members.filter(m => m.status === 'active').length}`, trend: 'up', icon: Users },
    ];
  }, [tasks, members]);

  const tasksByStatus = useMemo(() => {
    const statuses = [
      { key: 'todo', label: 'To Do', color: 'bg-slate-400' },
      { key: 'in-progress', label: 'In Progress', color: 'bg-blue-500' },
      { key: 'done', label: 'Done', color: 'bg-emerald-500' },
      { key: 'rejected', label: 'Rejected', color: 'bg-red-500' },
    ];

    const total = tasks.length;
    return statuses.map(s => {
      const count = tasks.filter(t => t.status === s.key).length;
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      return { status: s.label, count, percentage, color: s.color };
    });
  }, [tasks]);

  const tasksByPriority = useMemo(() => {
    const priorities = [
      { key: 'urgent', label: 'Urgent', color: 'bg-red-500' },
      { key: 'high', label: 'High', color: 'bg-orange-500' },
      { key: 'medium', label: 'Medium', color: 'bg-blue-500' },
      { key: 'low', label: 'Low', color: 'bg-emerald-500' },
    ];

    return priorities.map(p => ({
      priority: p.label,
      count: tasks.filter(t => t.priority === p.key).length,
      color: p.color
    }));
  }, [tasks]);

  const completionTrend = useMemo(() => {
    const trend = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const count = tasks.filter(t =>
        t.status === 'done' && t.createdAt?.startsWith(dateStr)
      ).length;

      trend.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        value: count
      });
    }
    return trend;
  }, [tasks]);

  const handleExportPDF = () => {
    const element = reportRef.current;
    if (!element) return;

    // Options to make it look good on PDF
    const opt = {
      margin: [10, 5, 10, 5],
      filename: `Report_${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0f172a', // Navy-900 equivalent
        logging: false,
        windowWidth: 1200
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    const exportBtn = document.getElementById('export-pdf-btn');
    if (exportBtn) exportBtn.style.visibility = 'hidden';

    // Using the worker API specifically to ensure it triggers
    html2pdf().from(element).set(opt).toPdf().get('pdf').save().then(() => {
      if (exportBtn) exportBtn.style.visibility = 'visible';
    }).catch(err => {
      console.error('PDF Export Error:', err);
      if (exportBtn) exportBtn.style.visibility = 'visible';
      alert('Failed to generate PDF. Please try again.');
    });
  };

  return (
    <div className="space-y-6" ref={reportRef}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Reports</h1>
          <p className="text-text-muted">Analytics and insights</p>
        </div>
        <button
          id="export-pdf-btn"
          onClick={handleExportPDF}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white text-sm font-medium flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
        >
          <Download className="w-4 h-4" />
          Export PDF
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="glass-panel rounded-xl p-6 border border-navy-700/50 hover:border-blue-500/30 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                <stat.icon className="w-6 h-6 text-blue-500" />
              </div>
              <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-3xl font-bold text-text-bright">{stat.value}</h3>
            <p className="text-sm text-text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks by Status */}
        <div className="glass-panel rounded-xl p-6 border border-navy-700/50">
          <h2 className="text-lg font-semibold text-text-bright mb-6">Tasks by Status</h2>
          <div className="space-y-4">
            {tasksByStatus.map((item, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-text-muted">{item.status}</span>
                  <span className="text-sm text-text-bright font-medium">{item.count} ({item.percentage}%)</span>
                </div>
                <div className="h-2 bg-navy-700/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          {tasks.length === 0 && (
            <div className="mt-8 flex flex-col items-center justify-center text-text-muted py-8">
              <AlertCircle className="w-12 h-12 mb-2 opacity-20" />
              <p>No tasks found to generate reports</p>
            </div>
          )}
        </div>

        {/* Tasks by Priority */}
        <div className="glass-panel rounded-xl p-6 border border-navy-700/50">
          <h2 className="text-lg font-semibold text-text-bright mb-6">Tasks by Priority</h2>
          <div className="space-y-4">
            {tasksByPriority.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color} shadow-[0_0_8px_rgba(0,0,0,0.3)]`}></div>
                  <span className="text-text-muted">{item.priority}</span>
                </div>
                <span className="text-text-bright font-medium">{item.count}</span>
              </div>
            ))}
          </div>

          {/* Simple bar visualization */}
          <div className="flex h-4 rounded-full overflow-hidden mt-8 bg-navy-700/50 shadow-inner">
            {tasksByPriority.map((item, index) => {
              const total = tasks.length || 1;
              const width = (item.count / total) * 100;
              return (
                <div
                  key={index}
                  className={`${item.color}`}
                  style={{ width: `${width}%` }}
                ></div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="glass-panel rounded-xl p-6 border border-navy-700/50">
        <h2 className="text-lg font-semibold text-text-bright mb-6">Daily Completion Trend</h2>
        <div className="h-64 flex items-end justify-between gap-4 px-2">
          {completionTrend.map((item, index) => {
            const maxValue = Math.max(...completionTrend.map(i => i.value), 5); // Minimum scale of 5
            const height = (item.value / maxValue) * 100;
            return (
              <div key={index} className="flex-1 flex flex-col items-center gap-3 group relative h-full">
                {/* Bar Container (visible background) */}
                <div className="flex-1 w-full bg-navy-800/50 rounded-t-lg relative overflow-hidden ring-1 ring-white/5">
                  {/* Tooltip */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-600 text-white text-[10px] px-2 py-1 rounded border border-blue-400 font-bold pointer-events-none z-10 whitespace-nowrap shadow-xl">
                    {item.value} Tasks Done
                  </div>

                  {/* The Actual Bar */}
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600 to-blue-400 group-hover:from-blue-500 group-hover:to-blue-300 transition-all duration-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                    style={{ height: `${Math.max(item.value > 0 ? 4 : 0, height)}%` }}
                  >
                    {item.value > 0 && (
                      <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/30" />
                    )}
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted group-hover:text-blue-400 transition-colors">{item.day}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Reports;
