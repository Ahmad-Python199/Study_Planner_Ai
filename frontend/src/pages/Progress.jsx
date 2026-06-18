import React, { useState, useEffect } from 'react';
import { progressService, aiService } from '../services/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  Flame, 
  Clock, 
  CheckCircle, 
  TrendingUp, 
  AlertCircle,
  Brain,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';

const COLORS = ['#8b5cf6', '#a78bfa', '#f59e0b', '#10b981', '#06b6d4', '#ec4899'];

const Progress = () => {
  const [stats, setStats] = useState(null);
  const [weakness, setWeakness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const progressStats = await progressService.getStats();
        setStats(progressStats);
      } catch (err) {
        console.error("Failed to load progress stats", err);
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

    fetchAnalytics();
    fetchAIData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="h-10 w-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Aggregating study records...</p>
      </div>
    );
  }

  const hasSubjects = stats?.subjects?.length > 0;
  
  // Prepare subject progress pie chart data
  const pieData = stats?.subjects ? stats.subjects.map(s => ({
    name: s.name,
    value: s.progress || 10 // Fallback to show segment even if 0
  })) : [];

  // Prepare weekly study hours data
  const barData = stats?.weekly_hours_distribution || [];

  return (
    <div className="space-y-8 text-left">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Progress Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Visualize study milestones, course completion scores, and active study session trends.</p>
      </div>

      {/* Main Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 font-semibold">Active Learning Streak</p>
          <div className="flex items-center gap-2 mt-2">
            <Flame className="h-5 w-5 text-orange-400 fill-orange-400/15" />
            <h3 className="text-xl sm:text-2xl font-bold text-white">{stats?.active_streak || 0} Days</h3>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 font-semibold">Total Time Logged</p>
          <div className="flex items-center gap-2 mt-2">
            <Clock className="h-5 w-5 text-primary-400" />
            <h3 className="text-xl sm:text-2xl font-bold text-white">{stats?.total_study_hours || 0} Hours</h3>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 font-semibold">Tasks Completed</p>
          <div className="flex items-center gap-2 mt-2">
            <CheckCircle className="h-5 w-5 text-emerald-400" />
            <h3 className="text-xl sm:text-2xl font-bold text-white">{stats?.completed_tasks_count || 0} / { (stats?.completed_tasks_count || 0) + (stats?.pending_tasks_count || 0) }</h3>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 font-semibold">Average Curriculum Progress</p>
          <div className="flex items-center gap-2 mt-2">
            <TrendingUp className="h-5 w-5 text-cyan-400" />
            <h3 className="text-xl sm:text-2xl font-bold text-white">{stats?.overall_progress || 0}%</h3>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* Weekly Study Hours Bar Chart */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Study Distribution (Past 7 Days)</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: '11px' }}
                  itemStyle={{ color: '#8b5cf6', fontSize: '12px' }}
                />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subjects Progress Pie Chart */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-between min-h-[350px]">
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Course Share & Milestones</h3>
          </div>
          {hasSubjects ? (
            <div className="h-56 w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-black text-white">{stats.overall_progress}%</span>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Avg Progress</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 italic">
              No course subjects found to chart.
            </div>
          )}
          
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-2">
            {stats?.subjects?.map((sub, i) => (
              <div key={sub.id} className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.COLORS?.length || COLORS.length] }} />
                <span>{sub.name} ({sub.progress}%)</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Weak Chapter Diagnostics Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md relative overflow-hidden bg-gradient-to-tr from-slate-900 via-slate-900 to-accent-950/10">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-1.5">
          <Brain className="h-5 w-5 text-accent-400" />
          AI Diagnosis: Weak Topics & Chapter Alerts
        </h3>
        
        {aiLoading ? (
          <div className="flex items-center justify-center py-12 gap-2 text-xs text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-primary-500" />
            <span>AI is diagnosing curriculum benchmarks in the background...</span>
          </div>
        ) : weakness?.weak_areas && weakness.weak_areas.length > 0 ? (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {weakness.weak_areas.map((w, idx) => (
                <div key={idx} className="p-4 bg-slate-950/45 border border-slate-850 rounded-xl relative overflow-hidden">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-400">Subject: <span className="text-slate-200">{w.subject}</span></h4>
                      <h3 className="text-sm font-bold text-white mt-1">Topic: {w.chapter}</h3>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      w.confidence_score < 50 
                        ? 'bg-rose-950/40 text-rose-400 border-rose-900' 
                        : 'bg-amber-950/40 text-amber-400 border-amber-900'
                    }`}>
                      Confidence: {w.confidence_score}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mt-3">
                    <strong>Suggestion:</strong> {w.improvement_suggestions}
                  </p>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-850/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/30 -mx-6 -mb-6 p-6">
              <div className="text-xs text-slate-350">
                <strong>General Strategy Advice:</strong> {weakness.study_recommendations}
              </div>
              <Link to="/chat" className="text-xs font-bold text-accent-450 hover:text-accent-400 flex items-center gap-0.5 flex-shrink-0">
                Review concepts in Chat <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
            Analyze your curriculum by completing tasks and answering topic quizzes to populate weak topic suggestions.
          </div>
        )}
      </div>
    </div>
  );
};

export default Progress;
