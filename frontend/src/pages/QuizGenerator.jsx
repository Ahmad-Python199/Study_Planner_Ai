import React, { useState, useEffect } from 'react';
import { subjectService, aiService } from '../services/api';
import { 
  Sparkles, 
  HelpCircle, 
  Award, 
  Check, 
  X, 
  ChevronRight, 
  AlertCircle, 
  Loader2,
  Calendar,
  History,
  Trash2
} from 'lucide-react';

const QuizGenerator = () => {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  // Quiz runner states
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState('');
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleDeleteQuiz = async (quizId, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this quiz record?")) return;
    try {
      await aiService.deleteQuiz(quizId);
      setHistory(history.filter(h => h.id !== quizId));
    } catch (err) {
      console.error("Failed to delete quiz record", err);
    }
  };

  const fetchSubjectsAndHistory = async () => {
    try {
      const [subs, logs] = await Promise.all([
        subjectService.getAll(),
        aiService.getQuizHistory()
      ]);
      setSubjects(subs);
      setHistory(logs);
    } catch (err) {
      console.error("Failed to load quiz metadata", err);
    }
  };

  useEffect(() => {
    fetchSubjectsAndHistory();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please provide a topic name.');
      return;
    }

    setLoading(true);
    setError('');
    setActiveQuiz(null);
    setQuizFinished(false);
    setCurrentQuestionIdx(0);
    setAnswered(false);
    setSelectedOption('');
    setScore(0);

    try {
      const quizData = await aiService.generateQuiz(
        subjectId ? parseInt(subjectId) : null,
        topic,
        difficulty
      );
      if (quizData && quizData.questions?.length > 0) {
        setActiveQuiz(quizData);
      } else {
        setError('Failed to generate quiz. AI returned empty questions.');
      }
    } catch (err) {
      setError('AI Quiz generation failed. Verify your API keys are configured.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = () => {
    if (!selectedOption) return;
    setAnswered(true);
    const correct = activeQuiz.questions[currentQuestionIdx].correct_answer;
    if (selectedOption === correct) {
      setScore(score + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption('');
    setAnswered(false);
    if (currentQuestionIdx + 1 < activeQuiz.questions.length) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      setQuizFinished(true);
      submitQuizScore();
    }
  };

  const submitQuizScore = async () => {
    setSubmitting(true);
    try {
      await aiService.submitQuiz(activeQuiz.id, score + (selectedOption === activeQuiz.questions[currentQuestionIdx].correct_answer ? 1 : 0));
      fetchSubjectsAndHistory();
    } catch (err) {
      console.error("Failed to submit score", err);
    } finally {
      setSubmitting(false);
    }
  };

  const getSubjectName = (subId) => {
    const sub = subjects.find(s => s.id === subId);
    return sub ? sub.name : 'General study';
  };

  return (
    <div className="space-y-8 text-left">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">AI Quiz Generator</h1>
        <p className="text-slate-400 text-sm mt-1">Challenge yourself. Generate immediate multiple-choice quizzes and review explanations.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Form / Runner */}
        <div className="lg:col-span-8">
          
          {/* Active Quiz Runner */}
          {activeQuiz ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              
              {/* Finish screen */}
              {quizFinished ? (
                <div className="text-center py-12 space-y-6 flex flex-col items-center max-w-sm mx-auto">
                  <div className="h-16 w-16 bg-accent-500/10 text-accent-400 rounded-full flex items-center justify-center border border-accent-500/20 shadow animate-bounce">
                    <Award className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Quiz Completed!</h3>
                    <p className="text-xs text-slate-500 mt-1">Subject: {getSubjectName(activeQuiz.subject_id)} | Topic: {activeQuiz.topic}</p>
                  </div>
                  <div className="text-4xl font-extrabold text-slate-100 bg-slate-950 px-6 py-3 rounded-2xl border border-slate-850">
                    {score} / {activeQuiz.total_questions}
                  </div>
                  <p className="text-xs text-slate-400">
                    {score === activeQuiz.total_questions 
                      ? 'Perfect Score! Exceptional understanding!' 
                      : score >= 3 
                        ? 'Great job! You passed the topic assessment!' 
                        : 'Consider reviewing study notes and testing again.'}
                  </p>
                  <button
                    onClick={() => setActiveQuiz(null)}
                    className="w-full bg-primary-600 hover:bg-primary-550 text-white font-semibold py-3 rounded-xl text-xs transition-all"
                  >
                    Generate Another Quiz
                  </button>
                </div>
              ) : (
                /* Question Screen */
                <div>
                  <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Topic: {activeQuiz.topic}</span>
                      <h3 className="text-sm font-semibold text-slate-200 mt-0.5">Question {currentQuestionIdx + 1} of {activeQuiz.questions.length}</h3>
                    </div>
                    
                    <span className="text-xs font-bold text-accent-400 bg-accent-950/50 border border-accent-900/50 px-3 py-1 rounded-xl">
                      Score: {score}
                    </span>
                  </div>

                  {/* Question Box */}
                  <h2 className="text-md sm:text-lg font-bold text-white leading-normal mb-6">
                    {activeQuiz.questions[currentQuestionIdx].question}
                  </h2>

                  {/* Options List */}
                  <div className="space-y-3">
                    {activeQuiz.questions[currentQuestionIdx].options.map((opt, index) => {
                      const isSelected = selectedOption === opt;
                      const correctAns = activeQuiz.questions[currentQuestionIdx].correct_answer;
                      
                      let optionStyle = 'bg-slate-950/50 border-slate-800 text-slate-300';
                      if (isSelected) {
                        optionStyle = 'bg-primary-950/45 border-primary-650 text-primary-300';
                      }
                      
                      if (answered) {
                        if (opt === correctAns) {
                          optionStyle = 'bg-emerald-950/60 border-emerald-700 text-emerald-300';
                        } else if (isSelected) {
                          optionStyle = 'bg-rose-950/60 border-rose-700 text-rose-300';
                        } else {
                          optionStyle = 'opacity-40 bg-slate-950/50 border-slate-800 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={index}
                          disabled={answered}
                          onClick={() => setSelectedOption(opt)}
                          className={`w-full text-left p-4 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {answered && opt === correctAns && <Check className="h-4.5 w-4.5 text-emerald-400 flex-shrink-0" />}
                          {answered && isSelected && opt !== correctAns && <X className="h-4.5 w-4.5 text-rose-400 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation feedback */}
                  {answered && (
                    <div className="mt-6 p-4 bg-slate-950/55 border border-slate-850 rounded-2xl animate-in fade-in slide-in-from-top-1.5 duration-200">
                      <p className="text-[11px] font-bold text-accent-400 uppercase tracking-wider">AI Explanation</p>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                        {activeQuiz.questions[currentQuestionIdx].explanation}
                      </p>
                    </div>
                  )}

                  {/* Controls */}
                  <div className="mt-8 flex justify-end">
                    {!answered ? (
                      <button
                        onClick={handleAnswerSubmit}
                        disabled={!selectedOption}
                        className="bg-primary-600 hover:bg-primary-500 text-white font-semibold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        Submit Response
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className="bg-accent-500 hover:bg-accent-450 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs flex items-center gap-1 transition-all shadow"
                      >
                        {currentQuestionIdx + 1 === activeQuiz.questions.length ? 'Finish Quiz' : 'Next Question'}
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

            </div>
          ) : (
            /* Setup Quiz Form */
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <h3 className="text-md font-bold text-white mb-6 flex items-center gap-1.5 border-b border-slate-800 pb-3">
                <HelpCircle className="h-5 w-5 text-primary-400" />
                Configure AI Quiz
              </h3>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-950/45 border border-rose-900/40 text-rose-350 text-xs flex gap-2 items-center">
                  <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Select Subject Course</label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="">General Study (No subject mapping)</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Enter Topic / Chapter Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Electric Fields, Search Algorithms, World War 2"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                    required
                  />
                  <span className="text-[10px] text-slate-550 leading-normal">Our AI will formulate 15 custom MCQ test questions on this topic.</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-400">Quiz Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                  >
                    <option value="easy">Easy (Foundational concepts)</option>
                    <option value="medium">Medium (Standard testing questions)</option>
                    <option value="hard">Hard (Advanced logic / word problems)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary-600 hover:bg-primary-550 text-white font-semibold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md mt-4"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      Generating AI Quiz...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4.5 w-4.5 text-accent-300" />
                      Generate and Start Quiz
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

        </div>

        {/* Right Column: Quiz History Logs */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-slate-800 pb-3">
            <History className="h-4.5 w-4.5 text-slate-400" />
            Quiz Score Log
          </h3>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {history.length > 0 ? (
              history.map((log) => (
                <div key={log.id} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl flex justify-between items-center gap-2 group hover:border-slate-800 transition-all">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-200 truncate">{log.topic}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">{getSubjectName(log.subject_id)} | {log.difficulty}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        log.score !== null 
                          ? log.score >= 3 
                            ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/40' 
                            : 'bg-rose-950/50 text-rose-400 border border-rose-900/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {log.score !== null ? `${log.score}/${log.total_questions}` : 'Abandoned'}
                      </span>
                      <p className="text-[9px] text-slate-550 mt-1">{new Date(log.created_at).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={(e) => handleDeleteQuiz(log.id, e)}
                      className="p-1.5 rounded-lg bg-rose-950/25 hover:bg-rose-950/50 text-rose-400 hover:text-rose-350 transition-colors"
                      title="Delete Quiz History"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic py-4 text-center">No quiz history completed yet.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default QuizGenerator;
