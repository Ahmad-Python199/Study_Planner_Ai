import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { progressService, aiService } from '../services/api';
import { 
  Flame, 
  Clock, 
  CheckCircle, 
  Calendar, 
  Sparkles, 
  BookOpen, 
  ChevronRight, 
  Plus, 
  ArrowRight,
  TrendingUp,
  Brain,
  Loader2
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weakness, setWeakness] = useState(null);
  const [aiLoading, setAiLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const progressStats = await progressService.getStats();
        setStats(progressStats);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchAIData = async () => {
      try {
        const weakData = await aiService.getWeakTopics();
        setWeakness(weakData);
      } catch (aiErr) {
        console.error("AI weakness retrieval failed", aiErr);
      } finally {
        setAiLoading(false);
      }
    };

    fetchDashboardData();
    fetchAIData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="h-10 w-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Organizing your dashboard...</p>
      </div>
    );
  }

  const hasSubjects = stats?.subjects?.length > 0;
  
  // Custom parsing for AI recommendations based on DB stats
  const getRecommendation = () => {
    if (weakness?.weak_areas?.length > 0) {
      const weak = weakness.weak_areas[0];
      return `Spend 30m reviewing ${weak.chapter} in ${weak.subject}. Recommendation: ${weak.improvement_suggestions}`;
    }
    if (stats?.overall_progress < 30) {
      return "Add your exam dates and generate an AI study plan to start building your routine!";
    }
    return "You are doing great! Use the AI Quiz Generator to test your understanding of recent topics.";
  };

  return (
    <div className="space-y-8 text-left">
      {/* Welcome & Quick Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Your Study Desk</h1>
          <p className="text-slate-400 text-sm mt-1">Here is a summary of your academic trajectory.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Link
            to="/planner"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-semibold shadow transition-all duration-200"
          >
            <Sparkles className="h-4 w-4" />
            Generate Study Plan
          </Link>
          <Link
            to="/subjects"
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </Link>
        </div>
      </div>

      {/* Main Core Metric Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Streak Card */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-orange-950/65 flex items-center justify-center text-orange-400">
            <Flame className="h-6 w-6 fill-orange-400/20" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Active Streak</p>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">{stats?.active_streak || 0} days</h3>
          </div>
        </div>

        {/* Study Hours Card */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary-950/65 flex items-center justify-center text-primary-400">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Study Hours</p>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">{stats?.total_study_hours || 0} hrs</h3>
          </div>
        </div>

        {/* Completed Tasks Card */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-950/65 flex items-center justify-center text-emerald-400">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Completed Tasks</p>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">{stats?.completed_tasks_count || 0} tasks</h3>
          </div>
        </div>

        {/* Average Progress Card */}
        <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-cyan-950/65 flex items-center justify-center text-cyan-400">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Overall Progress</p>
            <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">{stats?.overall_progress || 0}%</h3>
          </div>
        </div>
      </div>

      {/* Required Dashboard Grid Cards */}
      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* Left Column: Today's Goal, Weekly Progress, AI Recommendation */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            
            {/* Card 1: Today's Goal */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Goal of the Day</span>
                <h3 className="text-lg font-bold text-white mt-1">Daily Study Target</h3>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  {stats?.pending_tasks_count > 0 
                    ? `You have ${stats.pending_tasks_count} study tasks remaining today. Complete them to maintain your learning streak.`
                    : 'All study tasks for today are completed! Great job!'}
                </p>
              </div>
              <div className="mt-6">
                <Link to="/tasks" className="text-primary-400 hover:text-primary-300 font-semibold text-xs flex items-center gap-1">
                  Go to Task Desk <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Card 2: Weekly Progress */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pace Analysis</span>
                <h3 className="text-lg font-bold text-white mt-1">Weekly Task Ratio</h3>
                
                {/* Visual completion meter */}
                <div className="mt-4 flex items-center gap-4">
                  <div className="relative flex-1 bg-slate-850 h-3 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="bg-gradient-to-r from-primary-500 to-accent-500 h-full rounded-full transition-all duration-500" 
                      style={{ 
                        width: `${
                          stats?.completed_tasks_count + stats?.pending_tasks_count > 0 
                            ? (stats.completed_tasks_count / (stats.completed_tasks_count + stats.pending_tasks_count)) * 100 
                            : 0
                        }%` 
                      }} 
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-350">
                    {stats?.completed_tasks_count + stats?.pending_tasks_count > 0 
                      ? Math.round((stats.completed_tasks_count / (stats.completed_tasks_count + stats.pending_tasks_count)) * 100)
                      : 0}%
                  </span>
                </div>
                <p className="text-slate-450 text-[11px] mt-2">
                  Completed {stats?.completed_tasks_count || 0} of { (stats?.completed_tasks_count || 0) + (stats?.pending_tasks_count || 0) } total scheduled tasks.
                </p>
              </div>
              <div className="mt-4">
                <Link to="/progress" className="text-primary-400 hover:text-primary-300 font-semibold text-xs flex items-center gap-1">
                  View full analytics <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

          </div>

          {/* Card 3: AI Recommendation */}
          <div className="bg-slate-900 border border-primary-850/40 rounded-2xl p-6 relative overflow-hidden bg-gradient-to-tr from-slate-900 via-slate-900 to-primary-950/20">
            <div className="absolute top-0 right-0 bg-primary-600/10 text-primary-400 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl border-l border-b border-primary-900/35">
              Live AI Tip
            </div>
            <div className="flex gap-4 items-start">
              <div className="h-10 w-10 rounded-xl bg-primary-950/65 flex items-center justify-center text-primary-400 border border-primary-900/40 flex-shrink-0">
                <Brain className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 flex-1 min-w-0">
                <h3 className="text-md font-bold text-white flex items-center gap-1">
                  AI Recommendation
                </h3>
                {aiLoading ? (
                  <div className="flex items-center gap-2 text-xs text-slate-500 py-1">
                    <Loader2 className="h-4 w-4 animate-spin text-primary-500" />
                    <span>Analyzing performance in background...</span>
                  </div>
                ) : (
                  <p className="text-slate-300 text-sm leading-relaxed">
                    {getRecommendation()}
                  </p>
                )}
              </div>
            </div>
            {weakness?.weak_areas?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center">
                <span className="text-xs text-slate-500">Struggling with: <strong className="text-slate-300">{weakness.weak_areas[0].chapter}</strong></span>
                <Link to="/chat" className="text-xs font-semibold text-accent-400 hover:text-accent-300 flex items-center gap-0.5">
                  Ask StudyAI Chat <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Card 4: Upcoming Exams */}
        <div className="lg:col-span-4">
          <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-6 h-full flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Timeline</span>
              <h3 className="text-lg font-bold text-white mt-1">Upcoming Exams</h3>
              
              <div className="mt-5 space-y-4">
                {stats?.upcoming_exams?.length > 0 ? (
                  stats.upcoming_exams.map((ex, idx) => (
                    <div key={idx} className="flex justify-between items-start p-3 bg-slate-950/45 rounded-xl border border-slate-850">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-250">{ex.subject}</h4>
                        <p className="text-[11px] text-slate-550 mt-0.5">
                          {new Date(ex.exam_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-accent-400 bg-accent-950/60 border border-accent-900/50 px-2 py-0.5 rounded">
                          {ex.days_remaining} days left
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                    No upcoming exams configured. Update exam dates in Subjects tab.
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-6">
              <Link to="/subjects" className="text-primary-400 hover:text-primary-300 font-semibold text-xs flex items-center gap-1 justify-center py-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-xl transition-all">
                Manage Course Subjects
              </Link>
            </div>
          </div>
        </div>

      </div>

      {/* Empty State Banner if no subjects configured */}
      {!hasSubjects && (
        <div className="p-8 rounded-3xl bg-slate-950 border border-slate-850 flex flex-col items-center justify-center text-center gap-4 py-12">
          <BookOpen className="h-12 w-12 text-slate-700" />
          <div className="space-y-1.5 max-w-md">
            <h3 className="text-lg font-bold text-slate-200">Start by adding your subjects</h3>
            <p className="text-slate-450 text-sm">
              We need to know what you are studying to build customized schedules and track completed chapters.
            </p>
          </div>
          <button
            onClick={() => navigate('/subjects')}
            className="mt-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-primary-950/30"
          >
            Add First Subject <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
