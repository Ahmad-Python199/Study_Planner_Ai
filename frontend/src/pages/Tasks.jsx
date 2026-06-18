import React, { useState, useEffect } from 'react';
import { taskService, subjectService } from '../services/api';
import { 
  Plus, 
  Trash2, 
  CheckSquare, 
  Square, 
  Clock, 
  AlertCircle, 
  Sparkles,
  BookOpen,
  Calendar,
  X,
  PlusCircle,
  Award
} from 'lucide-react';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Custom Task state
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [duration, setDuration] = useState(30);
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');

  // Spaced Repetition Modal State
  const [repModalOpen, setRepModalOpen] = useState(false);
  const [repTopic, setRepTopic] = useState('');
  const [repSubjectId, setRepSubjectId] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  const fetchData = async () => {
    try {
      const [subjectsData, tasksData] = await Promise.all([
        subjectService.getAll(),
        taskService.getAll(selectedSubjectFilter || null)
      ]);
      setSubjects(subjectsData);
      setTasks(tasksData);
    } catch (err) {
      console.error("Failed to load task data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedSubjectFilter]);

  const handleToggleStatus = async (task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const updated = await taskService.update(task.id, { status: nextStatus });
      setTasks(tasks.map(t => t.id === task.id ? updated : t));
    } catch (err) {
      console.error("Failed to toggle task status", err);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await taskService.delete(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Task title is required.');
      return;
    }

    const payload = {
      title,
      duration: parseInt(duration),
      priority,
      status: 'pending',
      subject_id: subjectId ? parseInt(subjectId) : null,
      due_date: dueDate ? new Date(dueDate).toISOString() : new Date().toISOString()
    };

    try {
      const created = await taskService.create(payload);
      setTasks([...tasks, created]);
      setModalOpen(false);
      // Reset form
      setTitle('');
      setSubjectId('');
      setDuration(30);
      setPriority('medium');
      setDueDate('');
      setErrorMsg('');
    } catch (err) {
      setErrorMsg('Failed to create task.');
    }
  };

  const handleCreateSpacedRepetition = async (e) => {
    e.preventDefault();
    if (!repTopic.trim() || !repSubjectId) {
      setErrorMsg('Please enter a topic and select a subject.');
      return;
    }

    try {
      setLoading(true);
      await taskService.createSpacedRepetition(parseInt(repSubjectId), repTopic);
      setRepModalOpen(false);
      setRepTopic('');
      setRepSubjectId('');
      setErrorMsg('');
      await fetchData();
    } catch (err) {
      setErrorMsg('Failed to generate spaced repetition timeline.');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityBadge = (pr) => {
    switch (pr) {
      case 'high':
        return <span className="text-[9px] font-bold bg-rose-950/60 text-rose-400 border border-rose-900/60 px-2 py-0.5 rounded uppercase">High</span>;
      case 'low':
        return <span className="text-[9px] font-bold bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded uppercase">Low</span>;
      default:
        return <span className="text-[9px] font-bold bg-amber-950/60 text-amber-400 border border-amber-900/50 px-2 py-0.5 rounded uppercase">Medium</span>;
    }
  };

  const getSubjectName = (subId) => {
    const sub = subjects.find(s => s.id === subId);
    return sub ? sub.name : 'General study';
  };

  return (
    <div className="space-y-8 text-left relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Task Desk</h1>
          <p className="text-slate-400 text-sm mt-1">Manage study sessions and review tasks here.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => { setErrorMsg(''); setRepModalOpen(true); }}
            className="flex-1 sm:flex-none bg-accent-500 hover:bg-accent-450 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-accent-950/20"
          >
            <Sparkles className="h-4 w-4" />
            Spaced Repetition
          </button>
          <button
            onClick={() => { setErrorMsg(''); setModalOpen(true); }}
            className="flex-1 sm:flex-none bg-primary-600 hover:bg-primary-500 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md hover:-translate-y-0.5"
          >
            <Plus className="h-4.5 w-4.5" />
            Add Task
          </button>
        </div>
      </div>

      {/* Filter layout */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-slate-400">Filter Course:</span>
        <select
          value={selectedSubjectFilter}
          onChange={(e) => setSelectedSubjectFilter(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-350 focus:outline-none focus:border-primary-500 cursor-pointer"
        >
          <option value="">All Subjects</option>
          {subjects.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
          <div className="h-10 w-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Organizing task checklist...</p>
        </div>
      ) : tasks.length > 0 ? (
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-slate-950/45 text-slate-400 text-xs border-b border-slate-805 uppercase font-bold tracking-wider">
                  <th className="px-6 py-4 w-12">Status</th>
                  <th className="px-6 py-4">Task Title</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-805">
                {tasks.map((task) => (
                  <tr 
                    key={task.id} 
                    className={`hover:bg-slate-850/50 transition-colors ${
                      task.status === 'completed' ? 'opacity-55' : ''
                    }`}
                  >
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleToggleStatus(task)}
                        className="text-slate-400 hover:text-slate-100 transition-colors"
                      >
                        {task.status === 'completed' ? (
                          <CheckSquare className="h-5.5 w-5.5 text-primary-500" />
                        ) : (
                          <Square className="h-5.5 w-5.5 text-slate-600" />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-200">
                      <span className={task.status === 'completed' ? 'line-through text-slate-500' : ''}>
                        {task.title}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-400">{getSubjectName(task.subject_id)}</span>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-350">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-slate-500" />
                        <span>{task.duration} min</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getPriorityBadge(task.priority)}</td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'Today'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-2 text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 rounded-lg transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="py-16 text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/15 max-w-xl mx-auto flex flex-col items-center gap-4">
          <CheckSquare className="h-10 w-10 text-slate-700" />
          <div>
            <h3 className="text-md font-bold text-slate-350">Your task list is empty</h3>
            <p className="text-xs text-slate-500 max-w-xs mt-1">Add a quick study task, apply an AI planner, or generate a spaced repetition review log.</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="bg-primary-600 hover:bg-primary-550 text-white text-xs font-semibold px-5 py-2 rounded-xl transition-all"
          >
            Create Task
          </button>
        </div>
      )}

      {/* standard add task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-6">Create Custom Task</h3>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/45 border border-rose-900/40 text-rose-350 text-xs flex gap-2 items-center">
                <AlertCircle className="h-4 w-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Task Title</label>
                <input
                  type="text"
                  placeholder="e.g. Read chapter 3, Solve calculus derivatives"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Subject Course</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                >
                  <option value="">General study (No subject)</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Duration (Minutes)</label>
                  <input
                    type="number"
                    min="5"
                    max="480"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-555 text-white font-semibold py-3.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow mt-4"
              >
                Create Task
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Spaced Repetition Modal */}
      {repModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setRepModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-accent-400" />
              <h3 className="text-lg font-bold text-white">Generate Spaced Repetition Tasks</h3>
            </div>
            
            <p className="text-slate-400 text-xs mb-6 leading-relaxed">
              Input a core topic. StudyAI generates 4 distinct tasks spread over 14 days: Learn (Day 1), Revision (Day 3), Revision (Day 7), and Final Review (Day 14).
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/45 border border-rose-900/40 text-rose-350 text-xs flex gap-2 items-center">
                <AlertCircle className="h-4 w-4" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateSpacedRepetition} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Core Topic Name</label>
                <input
                  type="text"
                  placeholder="e.g. Photosynthesis, Binary Search Trees"
                  value={repTopic}
                  onChange={(e) => setRepTopic(e.target.value)}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Associated Course Subject</label>
                <select
                  value={repSubjectId}
                  onChange={(e) => setRepSubjectId(e.target.value)}
                  className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                  required
                >
                  <option value="">-- Select Course Subject --</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-accent-500 hover:bg-accent-450 text-slate-950 font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow mt-4"
              >
                Generate 14-Day Timeline
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
