import { useState } from 'react';
import { X, Download, Calendar } from 'lucide-react';
import { parseISO } from 'date-fns';

const ExportTaskModal = ({ isOpen, onClose, tasks, fileNamePrefix = 'tasks' }) => {
    const [exportRange, setExportRange] = useState('all'); // 'all', '7days', '10weeks', '1month', '1year', 'custom'
    const [customStart, setCustomStart] = useState('');
    const [customEnd, setCustomEnd] = useState('');

    if (!isOpen) return null;

    const handleExport = () => {
        let tasksToExport = [...tasks];
        const now = new Date();

        if (exportRange !== 'all') {
            tasksToExport = tasksToExport.filter(task => {
                // Assume createdAt is the creation date. If not available, fallback to dueDate or exclude
                if (!task.createdAt) return false;

                const taskDate = new Date(task.createdAt);

                if (exportRange === '7days') {
                    const past = new Date();
                    past.setDate(now.getDate() - 7);
                    return taskDate >= past;
                }
                if (exportRange === '10weeks') {
                    const past = new Date();
                    past.setDate(now.getDate() - 70);
                    return taskDate >= past;
                }
                if (exportRange === '1month') {
                    const past = new Date();
                    past.setMonth(now.getMonth() - 1);
                    return taskDate >= past;
                }
                if (exportRange === '1year') {
                    const past = new Date();
                    past.setFullYear(now.getFullYear() - 1);
                    return taskDate >= past;
                }
                if (exportRange === 'custom') {
                    if (!customStart || !customEnd) return true; // Just export all if invalid
                    const start = new Date(customStart);
                    start.setHours(0, 0, 0, 0);
                    const end = new Date(customEnd);
                    end.setHours(23, 59, 59, 999);
                    return taskDate >= start && taskDate <= end;
                }
                return true;
            });
        }

        if (tasksToExport.length === 0) {
            alert("No tasks found for the selected date range.");
            return;
        }

        // Generate CSV
        const headers = ['ID', 'Title', 'Description', 'Status', 'Priority', 'Assignee', 'Due Date', 'Created At'];
        const csvRows = [
            headers.join(','),
            ...tasksToExport.map(t => {
                const title = (t.title || '').replace(/"/g, '""');
                const description = (t.description || '').replace(/"/g, '""');
                const assignee = t.assignee ? t.assignee.name || t.assignee : 'Unassigned';
                return `"${t.id}","${title}","${description}","${t.status || ''}","${t.priority || ''}","${assignee}","${t.dueDate || ''}","${t.createdAt || ''}"`;
            })
        ];

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${fileNamePrefix}_export_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between p-6 border-b border-[var(--border-main)]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                            <Download className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-[var(--text-bright)]">Export Tasks</h2>
                            <p className="text-sm text-[var(--text-muted)]">Download tasks as CSV</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-[var(--text-muted)] mb-3">
                            Select Time Range
                        </label>
                        <div className="space-y-2">
                            {[
                                { id: 'all', label: 'All Time' },
                                { id: '7days', label: 'Past 1 Week' },
                                { id: '10weeks', label: 'Past 10 Weeks' },
                                { id: '1month', label: 'Past Month' },
                                { id: '1year', label: 'Past Year' },
                                { id: 'custom', label: 'Custom Date Range' }
                            ].map(option => (
                                <label key={option.id} className={`flex items-center p-3 rounded-xl border cursor-pointer transition-colors ${exportRange === option.id ? 'border-blue-500 bg-blue-500/5' : 'border-[var(--border-main)] hover:border-[var(--text-muted)]'}`}>
                                    <input
                                        type="radio"
                                        name="exportRange"
                                        value={option.id}
                                        checked={exportRange === option.id}
                                        onChange={(e) => setExportRange(e.target.value)}
                                        className="w-4 h-4 text-blue-500 bg-[var(--bg-main)] border-[var(--border-main)] focus:ring-blue-500"
                                    />
                                    <span className="ml-3 text-[var(--text-bright)] font-medium">{option.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {exportRange === 'custom' && (
                        <div className="grid grid-cols-2 gap-4 pt-2">
                            <div>
                                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">From Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-[var(--text-muted)]" />
                                    <input
                                        type="date"
                                        value={customStart}
                                        onChange={(e) => setCustomStart(e.target.value)}
                                        className="w-full bg-[var(--bg-main)] border border-[var(--border-main)] rounded-lg pl-9 pr-3 py-2 text-[var(--text-bright)] focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">To Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-[var(--text-muted)]" />
                                    <input
                                        type="date"
                                        value={customEnd}
                                        onChange={(e) => setCustomEnd(e.target.value)}
                                        className="w-full bg-[var(--bg-main)] border border-[var(--border-main)] rounded-lg pl-9 pr-3 py-2 text-[var(--text-bright)] focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-[var(--border-main)] flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 text-[var(--text-muted)] hover:text-[var(--text-bright)] font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleExport}
                        disabled={exportRange === 'custom' && (!customStart || !customEnd)}
                        className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Download CSV
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExportTaskModal;
