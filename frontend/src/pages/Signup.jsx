import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Lock, Mail, User, Loader2, AlertCircle, Sparkles } from 'lucide-react';

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [educationLevel, setEducationLevel] = useState('Undergraduate');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !educationLevel) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await signup(name, email, password, educationLevel);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-6 py-12 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute bottom-1/4 right-1/2 w-[400px] h-[400px] bg-accent-950/10 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2 -z-10" />

      {/* Card Wrapper */}
      <div className="w-full max-w-md bg-slate-900 border border-slate-800/80 rounded-3xl p-8 backdrop-blur-md shadow-2xl relative">
        <div className="flex flex-col items-center gap-2 mb-8">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="h-10 w-10 text-primary-500" />
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
              StudyAI
            </span>
          </Link>
          <h2 className="text-xl font-bold text-slate-100 mt-4">Create your account</h2>
          <p className="text-slate-400 text-xs">Unlock your smart learning companion</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-950/35 border border-rose-900/40 text-rose-300 text-sm flex gap-3 items-center">
            <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-400">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="text"
                placeholder="Newton Einstein"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="email"
                placeholder="student@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="password"
                placeholder="Min. 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-primary-500 text-sm transition-colors"
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-semibold text-slate-400">Education Level</label>
            <div className="relative">
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800/80 rounded-2xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm transition-colors appearance-none cursor-pointer"
                required
              >
                <option value="High School">High School</option>
                <option value="Undergraduate">Undergraduate (College/Uni)</option>
                <option value="Graduate">Graduate (Master/PhD)</option>
                <option value="Professional">Professional Certification</option>
                <option value="Self-study">Self-Study / General Learner</option>
              </select>
              <div className="absolute right-4 top-4 pointer-events-none text-slate-500 text-xs">▼</div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 hover:bg-primary-550 text-white font-semibold py-3.5 rounded-2xl text-sm transition-all shadow-lg shadow-primary-950/40 hover:-translate-y-0.5 disabled:-translate-y-0 disabled:bg-primary-800 flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Setting up account...
              </>
            ) : (
              'Sign Up'
            )}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-semibold underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
