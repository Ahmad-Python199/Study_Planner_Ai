import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  BrainCircuit, 
  Calendar, 
  MessageSquare, 
  HelpCircle, 
  TrendingUp, 
  ChevronRight,
  Sparkles,
  ArrowRight
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-primary-500 selection:text-white overflow-hidden relative">
      {/* Decorative background glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary-900/10 rounded-full blur-[120px] -translate-y-1/2 -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-accent-950/10 rounded-full blur-[150px] translate-y-1/3 -z-10" />

      {/* Header */}
      <header className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-slate-900">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-primary-500" />
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
            StudyAI Planner
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-slate-100 transition-colors">
            Sign In
          </Link>
          <Link 
            to="/signup" 
            className="text-sm font-semibold bg-primary-600 hover:bg-primary-550 text-white px-5 py-2.5 rounded-full transition-all duration-200 shadow-lg shadow-primary-900/35 hover:-translate-y-0.5"
          >
            Start Free
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-32 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 flex flex-col gap-6 text-left">
          <div className="inline-flex items-center gap-2 bg-primary-950/45 border border-primary-800/40 px-4 py-2 rounded-full w-fit">
            <Sparkles className="h-4 w-4 text-accent-400" />
            <span className="text-xs font-semibold text-primary-300">Intelligent Academic Assistant</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-white">
            Personalized study plans, <br />
            <span className="bg-gradient-to-r from-primary-400 via-primary-300 to-accent-400 bg-clip-text text-transparent">
              powered by AI.
            </span>
          </h1>
          <p className="text-slate-400 text-lg sm:text-xl max-w-xl">
            Input your subjects, exam dates, and available hours. StudyAI crafts optimized daily routines, predicts weak chapters, generates MCQs, and schedules spaced repetitions.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mt-4">
            <Link 
              to="/signup" 
              className="bg-primary-600 hover:bg-primary-500 text-white font-semibold px-8 py-4 rounded-full flex items-center justify-center gap-2 transition-all shadow-xl shadow-primary-950/45 hover:-translate-y-0.5"
            >
              Get Started Now
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link 
              to="/login" 
              className="bg-slate-900 hover:bg-slate-850 text-slate-350 border border-slate-800 font-semibold px-8 py-4 rounded-full flex items-center justify-center gap-2 transition-all hover:text-white"
            >
              Sign In
            </Link>
          </div>
        </div>
        
        {/* Hero Image Mockup (Glassmorphism AI Card) */}
        <div className="lg:col-span-5 relative">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-primary-600 to-accent-400 opacity-20 blur-lg -z-10" />
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 backdrop-blur-md flex flex-col gap-4 text-left">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="text-xs font-semibold text-slate-400">YOUR AI STUDY PLAN</span>
              <span className="text-xs font-bold text-accent-400 bg-accent-950/60 border border-accent-950 px-2 py-1 rounded">ACTIVE STREAK: 7 DAYS</span>
            </div>
            
            <div className="space-y-3">
              <div className="bg-slate-950/50 border border-slate-800/60 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Math: Calculus Limits</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Duration: 60 min | Priority: High</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-900">Completed</span>
              </div>

              <div className="bg-slate-950/50 border border-slate-800/60 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Physics: Wave Properties</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Duration: 45 min | Priority: Medium</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-amber-950/60 text-amber-400 border border-amber-900">In Progress</span>
              </div>

              <div className="bg-slate-950/50 border border-slate-800/60 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Revision: Chemistry Elements</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Spaced Repetition: Day 3</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-400">Scheduled</span>
              </div>
            </div>

            <div className="mt-2 bg-gradient-to-r from-primary-900/40 to-slate-900 p-4 rounded-2xl border border-primary-800/20 flex gap-3 items-center">
              <BrainCircuit className="h-6 w-6 text-primary-400 flex-shrink-0" />
              <div className="text-xs text-slate-300 leading-normal">
                <strong>AI Advice:</strong> Allocate 15 mins more on Chemistry today. You completed Math 20 mins faster!
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="max-w-7xl mx-auto px-6 py-24 border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col gap-3">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Features engineered for high-performance learning
          </h2>
          <p className="text-slate-400">
            A comprehensive ecosystem leveraging advanced AI models (Gemini & OpenRouter) to adapt to your study schedule.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-slate-900/30 border border-slate-900 hover:border-slate-800/80 p-8 rounded-3xl transition-all duration-300 flex flex-col gap-4 text-left group">
            <div className="h-12 w-12 bg-primary-950 border border-primary-900 rounded-2xl flex items-center justify-center group-hover:bg-primary-900 transition-colors">
              <Calendar className="h-6 w-6 text-primary-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-200">Adaptive Planner</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Generates fully optimized weekly routines and assigns actionable daily tasks with time allocations based on your availability and exams.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/30 border border-slate-900 hover:border-slate-800/80 p-8 rounded-3xl transition-all duration-300 flex flex-col gap-4 text-left group">
            <div className="h-12 w-12 bg-accent-950 border border-accent-900 rounded-2xl flex items-center justify-center group-hover:bg-accent-900 transition-colors">
              <BrainCircuit className="h-6 w-6 text-accent-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-200">Weakness Detection</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Analyzes completed topics, scores from quizzes, and confidence ratings to isolate weak areas and offer targeted improvement workflows.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/30 border border-slate-900 hover:border-slate-800/80 p-8 rounded-3xl transition-all duration-300 flex flex-col gap-4 text-left group">
            <div className="h-12 w-12 bg-emerald-950 border border-emerald-900 rounded-2xl flex items-center justify-center group-hover:bg-emerald-900 transition-colors">
              <HelpCircle className="h-6 w-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-200">Smart Quiz Generator</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Instantly compile multiple-choice quizzes for any chapter and difficulty level. AI marks responses and explains why solutions are correct.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-slate-900/30 border border-slate-900 hover:border-slate-800/80 p-8 rounded-3xl transition-all duration-300 flex flex-col gap-4 text-left group">
            <div className="h-12 w-12 bg-rose-950 border border-rose-900 rounded-2xl flex items-center justify-center group-hover:bg-rose-900 transition-colors">
              <MessageSquare className="h-6 w-6 text-rose-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-200">AI Explanatory Chatbot</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Stuck on a concept? Talk with StudyAI. Ask it to "explain quantum mechanics", create summary sheets, or query mock quiz templates.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-slate-900/30 border border-slate-900 hover:border-slate-800/80 p-8 rounded-3xl transition-all duration-300 flex flex-col gap-4 text-left group">
            <div className="h-12 w-12 bg-indigo-950 border border-indigo-900 rounded-2xl flex items-center justify-center group-hover:bg-indigo-900 transition-colors">
              <ChevronRight className="h-6 w-6 text-indigo-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-200">Spaced Repetition</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Implements automated schedules that queue revisions at intervals (Day 1, 3, 7, 14) to enhance long-term memory retention.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-slate-900/30 border border-slate-900 hover:border-slate-800/80 p-8 rounded-3xl transition-all duration-300 flex flex-col gap-4 text-left group">
            <div className="h-12 w-12 bg-amber-950 border border-amber-900 rounded-2xl flex items-center justify-center group-hover:bg-amber-900 transition-colors">
              <TrendingUp className="h-6 w-6 text-amber-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-200">Progress Analytics</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Visualize subject completion metrics, tracking streaks, weekly study distributions, and remaining times before final exams.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-12 text-slate-500 text-sm">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary-500" />
            <span className="font-semibold text-slate-350">StudyAI Planner</span>
          </div>
          <p>© {new Date().getFullYear()} StudyAI Planner. Designed for modern learning portfolios.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
