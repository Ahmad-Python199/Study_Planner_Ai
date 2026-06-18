import React, { useState, useEffect } from 'react';
import { subjectService } from '../services/api';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Calendar, 
  Layers, 
  Award,
  X,
  Check,
  AlertCircle
} from 'lucide-react';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  
  // Form fields
  const [name, setName] = useState('');
  const [chaptersInput, setChaptersInput] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [examDate, setExamDate] = useState('');
  const [progress, setProgress] = useState(0);

  const [error, setError] = useState('');

  const fetchSubjects = async () => {
    try {
      const data = await subjectService.getAll();
      setSubjects(data);
    } catch (err) {
      console.error("Failed to load subjects", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleOpenAdd = () => {
    setEditId(null);
    setName('');
    setChaptersInput('');
    setDifficulty('medium');
    setExamDate('');
    setProgress(0);
    setError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (sub) => {
    setEditId(sub.id);
    setName(sub.name);
    setChaptersInput(sub.chapters ? sub.chapters.join(', ') : '');
    setDifficulty(sub.difficulty);
    setExamDate(sub.exam_date ? new Date(sub.exam_date).toISOString().split('T')[0] : '');
    setProgress(sub.progress || 0);
    setError('');
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject? This will also remove related study tasks.")) return;
    try {
      await subjectService.delete(id);
      setSubjects(subjects.filter(s => s.id !== id));
    } catch (err) {
      console.error("Failed to delete subject", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Subject name is required.');
      return;
    }

    const chapters = chaptersInput
      .split(',')
      .map(ch => ch.trim())
      .filter(ch => ch.length > 0);

    const payload = {
      name,
      chapters,
      difficulty,
      exam_date: examDate ? new Date(examDate).toISOString() : null,
      progress: parseFloat(progress)
    };

    try {
      if (editId) {
        await subjectService.update(editId, payload);
      } else {
        await subjectService.create(payload);
      }
      setModalOpen(false);
      fetchSubjects();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save subject. Please try again.');
    }
  };

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'easy':
        return <span className="text-[10px] font-bold bg-emerald-950/50 text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded uppercase">Easy</span>;
      case 'hard':
        return <span className="text-[10px] font-bold bg-rose-950/50 text-rose-400 border border-rose-900/50 px-2 py-0.5 rounded uppercase">Hard</span>;
      default:
        return <span className="text-[10px] font-bold bg-amber-950/50 text-amber-400 border border-amber-900/50 px-2 py-0.5 rounded uppercase">Medium</span>;
    }
  };

  return (
    <div className="space-y-8 text-left relative">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Course Subjects</h1>
          <p className="text-slate-400 text-sm mt-1">Configure subjects, topics, and difficulties for the AI study generator.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-primary-600 hover:bg-primary-500 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-primary-950/30 hover:-translate-y-0.5"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Subject
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
          <div className="h-10 w-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading curriculum boards...</p>
        </div>
      ) : subjects.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((sub) => (
            <div 
              key={sub.id} 
              className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden group shadow-lg"
            >
              {/* Top Row details */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  {getDifficultyBadge(sub.difficulty)}
                  
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => handleOpenEdit(sub)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
                      title="Edit Subject"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(sub.id)}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition-colors"
                      title="Delete Subject"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white leading-tight group-hover:text-primary-300 transition-colors mb-3">
                  {sub.name}
                </h3>

                {/* Exam target */}
                {sub.exam_date && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                    <Calendar className="h-4 w-4 text-primary-400" />
                    <span>Exam: <strong>{new Date(sub.exam_date).toLocaleDateString()}</strong></span>
                  </div>
                )}

                {/* Chapters display */}
                <div className="space-y-1.5 mb-6">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Layers className="h-4 w-4" />
                    <span>Syllabus Chapters:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sub.chapters && sub.chapters.length > 0 ? (
                      sub.chapters.map((ch, i) => (
                        <span key={i} className="text-[10px] bg-slate-850 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                          {ch}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-600 italic">No chapters defined</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress Bar Footer */}
              <div className="border-t border-slate-800/80 pt-4 mt-auto">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-400 mb-1.5">
                  <span>Progress Completion</span>
                  <span className="text-slate-250 font-bold">{sub.progress}%</span>
                </div>
                <div className="bg-slate-850 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-cyan-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${sub.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/15 max-w-xl mx-auto flex flex-col items-center gap-4">
          <Layers className="h-10 w-10 text-slate-700" />
          <div>
            <h3 className="text-md font-bold text-slate-350">Add study courses</h3>
            <p className="text-xs text-slate-500 max-w-xs mt-1">Configure subjects here so the AI engine can catalog chapters and allocate revision intervals.</p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="bg-primary-600 hover:bg-primary-505 text-white text-xs font-semibold px-5 py-2 rounded-xl transition-all"
          >
            Add Subject
          </button>
        </div>
      )}

      {/* Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-6">
              {editId ? 'Edit Subject Details' : 'Add New Subject'}
            </h3>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/45 border border-rose-900/40 text-rose-350 text-xs flex gap-2 items-center">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Physics, Data Structures"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Chapters / Topics (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Mechanics, Waves, Thermodynamics"
                  value={chaptersInput}
                  onChange={(e) => setChaptersInput(e.target.value)}
                  className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                />
                <span className="text-[10px] text-slate-550 leading-normal">Type each chapter separated by a comma. We'll tag them.</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Difficulty Scale</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Exam Target Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm focus:text-slate-100"
                  />
                </div>
              </div>

              {editId && (
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <label className="font-semibold">Completion Progress</label>
                    <span className="font-bold text-slate-250">{progress}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => setProgress(e.target.value)}
                    className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-primary-500"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-550 text-white font-semibold py-3 rounded-xl text-sm transition-all shadow-md mt-4 flex items-center justify-center gap-1.5"
              >
                <Check className="h-4 w-4" />
                {editId ? 'Save Edits' : 'Create Subject'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subjects;
