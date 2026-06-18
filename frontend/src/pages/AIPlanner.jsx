import React, { useState, useEffect } from 'react';
import { subjectService, aiService } from '../services/api';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  Flame, 
  Check, 
  AlertCircle, 
  Plus, 
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

const AIPlanner = () => {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [examDate, setExamDate] = useState('');
  const [availableHours, setAvailableHours] = useState(2.0);
  const [difficulty, setDifficulty] = useState('medium');

  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [generatedPlan, setGeneratedPlan] = useState(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await subjectService.getAll();
        setSubjects(data);
        if (data.length > 0) {
          // Pre-select all subjects by default
          setSelectedSubjects(data.map(s => s.id));
        }
      } catch (err) {
        console.error("Failed to load subjects for planner", err);
      }
    };
    fetchSubjects();
  }, []);

  const handleToggleSubject = (id) => {
    if (selectedSubjects.includes(id)) {
      setSelectedSubjects(selectedSubjects.filter(sid => sid !== id));
    } else {
      setSelectedSubjects([...selectedSubjects, id]);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (selectedSubjects.length === 0) {
      setErrorMsg('Please select at least one subject to generate a study plan.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    setGeneratedPlan(null);

    try {
      const plan = await aiService.generatePlan(
        selectedSubjects,
        examDate ? new Date(examDate).toISOString() : null,
        parseFloat(availableHours),
        difficulty
      );
      setGeneratedPlan(plan);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'AI Plan generation failed. Please confirm API keys are set in settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!generatedPlan) return;
    setApplying(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const response = await aiService.applyPlan(generatedPlan.id);
      setSuccessMsg(response.message || 'Successfully loaded plan into your tasks!');
    } catch (err) {
      setErrorMsg('Failed to apply study plan to your task log.');
    } finally {
      setApplying(false);
    }
  };

  const getDayList = (weeklySched) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days.filter(d => weeklySched[d] && weeklySched[d].length > 0);
  };

  return (
    <div className="space-y-8 text-left">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">AI Study Plan Generator</h1>
        <p className="text-slate-400 text-sm mt-1">Harness AI to draft an optimized study and revision roadmap mapped to your schedules.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Input form */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-md font-bold text-white mb-6 flex items-center gap-1.5 border-b border-slate-800 pb-3">
            <Sparkles className="h-5 w-5 text-primary-400" />
            Configure AI Planner
          </h3>

          <form onSubmit={handleGenerate} className="space-y-5">
            {/* Subjects Selection */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-slate-400">Select Subjects to Include</label>
              {subjects.length > 0 ? (
                <div className="space-y-2 max-h-40 overflow-y-auto border border-slate-800 p-3 rounded-xl bg-slate-950/60">
                  {subjects.map(s => (
                    <label key={s.id} className="flex items-center gap-3 text-xs text-slate-350 hover:text-slate-200 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={selectedSubjects.includes(s.id)}
                        onChange={() => handleToggleSubject(s.id)}
                        className="rounded border-slate-800 text-primary-600 focus:ring-primary-500 bg-slate-950 w-4 h-4"
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-slate-500 border border-dashed border-slate-805 p-3 rounded-xl text-center">
                  No subjects found. Add subjects first.
                </div>
              )}
            </div>

            {/* Target Exam Date */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Target Exam Date</label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm transition-colors"
              />
            </div>

            {/* Available hours per day */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <label className="font-semibold">Available Hours Per Day</label>
                <span className="font-bold text-slate-200">{availableHours} hours</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={availableHours}
                onChange={(e) => setAvailableHours(e.target.value)}
                className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
            </div>

            {/* Study Intensity */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Study Pace Intensity</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
              >
                <option value="easy">Easy (Relaxed, progressive learn pace)</option>
                <option value="medium">Medium (Standard balanced schedules)</option>
                <option value="hard">Hard (Intense, fast revision run)</option>
              </select>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-950/45 border border-rose-900/40 rounded-xl text-rose-350 text-xs flex gap-2 items-center">
                <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-550 text-white font-semibold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating Plan...
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5 text-accent-300" />
                  Generate Timetable
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Output layout */}
        <div className="lg:col-span-7 space-y-6">
          {successMsg && (
            <div className="p-4 bg-emerald-950/40 border border-emerald-900/40 rounded-xl text-emerald-350 text-sm flex gap-3 items-center">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {generatedPlan ? (
            <div className="space-y-6">
              {/* Controls layout */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-md font-bold text-slate-200">Study Plan Compiled Successfully!</h3>
                  <p className="text-xs text-slate-450 mt-1">Recommended load: {generatedPlan.generated_plan?.recommended_hours_per_week || generatedPlan.available_hours * 7} hours/week</p>
                </div>
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="bg-accent-500 hover:bg-accent-450 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-lg shadow-accent-950/20 disabled:bg-accent-700"
                >
                  {applying ? (
                    <>
                      <div className="h-3.5 w-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      Applying...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Apply Plan to Task Desk
                    </>
                  )}
                </button>
              </div>

              {/* Timetable schedule grid */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Weekly Schedule Timetable</h3>
                
                <div className="space-y-4">
                  {generatedPlan.generated_plan?.weekly_schedule && getDayList(generatedPlan.generated_plan.weekly_schedule).length > 0 ? (
                    getDayList(generatedPlan.generated_plan.weekly_schedule).map((day) => (
                      <div key={day} className="border-b border-slate-800/60 pb-3 last:border-0 last:pb-0">
                        <h4 className="text-xs font-bold text-primary-400 mb-2">{day}</h4>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {generatedPlan.generated_plan.weekly_schedule[day].map((tsk, i) => (
                            <div key={i} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl flex justify-between items-center">
                              <div>
                                <p className="text-xs font-semibold text-slate-250">{tsk.task}</p>
                                <span className="text-[10px] text-slate-500 font-medium">{tsk.subject}</span>
                              </div>
                              <span className="text-[10px] font-bold text-accent-400 bg-accent-950/50 px-2 py-0.5 rounded border border-accent-900/40">
                                {tsk.duration_minutes} min
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">No daily schedules generated.</p>
                  )}
                </div>
              </div>

              {/* Priority & Revisions split row */}
              <div className="grid sm:grid-cols-2 gap-6">
                
                {/* Priority Topics card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">AI Topic Priorities</h3>
                  <div className="space-y-3">
                    {generatedPlan.generated_plan?.priority_topics?.length > 0 ? (
                      generatedPlan.generated_plan.priority_topics.map((t, idx) => (
                        <div key={idx} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl">
                          <p className="text-xs font-bold text-slate-200">{t.topic}</p>
                          <p className="text-[10px] text-slate-450 mt-1 font-semibold">Subject: {t.subject}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{t.reason}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic">No topic priorities generated.</p>
                    )}
                  </div>
                </div>

                {/* Revision Dates card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Revision Milestones</h3>
                  <div className="space-y-3">
                    {generatedPlan.generated_plan?.revision_dates?.length > 0 ? (
                      generatedPlan.generated_plan.revision_dates.map((r, idx) => (
                        <div key={idx} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl flex justify-between items-center gap-3">
                          <div>
                            <p className="text-xs font-bold text-slate-200">{r.focus}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">Subject: {r.subject}</p>
                          </div>
                          <span className="text-[10px] font-bold text-primary-400 bg-primary-950/50 border border-primary-900 px-2 py-0.5 rounded flex-shrink-0">
                            {r.date}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic">No revision milestones generated.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="h-full min-h-[40vh] border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/15 flex flex-col justify-center items-center p-8 text-center gap-3">
              <Sparkles className="h-10 w-10 text-slate-700 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-350">Timetable Preview Area</h3>
              <p className="text-xs text-slate-500 max-w-sm">
                Select your parameters on the left and click Generate. The study plan grid will compile here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIPlanner;
