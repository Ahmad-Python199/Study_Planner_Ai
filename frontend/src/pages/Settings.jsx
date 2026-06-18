import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Lock, 
  Settings as SettingsIcon, 
  Check, 
  AlertCircle, 
  Sparkles,
  Award
} from 'lucide-react';

const Settings = () => {
  const { user, updateUser } = useAuth();
  
  // Profile forms
  const [name, setName] = useState(user?.name || '');
  const [educationLevel, setEducationLevel] = useState(user?.education_level || 'Undergraduate');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');

    try {
      await updateUser({
        name,
        email: user.email, // keeping email same
        password: password || '', // only update if provided
        education_level: educationLevel
      });
      setSuccess('Profile updated successfully!');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Failed to update settings details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-left max-w-2xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Desk Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Configure profile preferences and manage study credentials.</p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-900/40 rounded-2xl text-emerald-350 text-xs flex gap-3 items-center">
          <Check className="h-5 w-5 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-900/40 rounded-2xl text-rose-350 text-xs flex gap-3 items-center">
          <AlertCircle className="h-5 w-5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-805 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <h3 className="text-md font-bold text-white flex items-center gap-2 border-b border-slate-850 pb-4">
          <User className="h-5 w-5 text-primary-400" />
          Profile Credentials
        </h3>

        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Email Address (Read-only)</label>
              <input
                type="email"
                value={user?.email || ''}
                className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-500 text-sm cursor-not-allowed"
                disabled
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">Education Track</label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
              >
                <option value="High School">High School</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Graduate">Graduate</option>
                <option value="Professional">Professional</option>
                <option value="Self-study">Self-study</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-400">New Password (Optional)</label>
              <input
                type="password"
                placeholder="Leave blank to keep same"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-primary-500 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-850 pt-5 mt-6 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-primary-600 hover:bg-primary-550 text-white font-semibold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md"
            >
              {loading ? 'Saving preferences...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* API Configuration information card */}
      <div className="bg-slate-900 border border-slate-805 rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <h3 className="text-md font-bold text-white flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent-400" />
          AI Engine Status
        </h3>
        
        <p className="text-slate-400 text-xs leading-relaxed">
          AI features query the backend configuration. Ensure that your `.env` file contains either a valid `GEMINI_API_KEY` or `OPENROUTER_API_KEY`. You can toggle the active provider using the `AI_PROVIDER` environment variable.
        </p>

        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-2xl flex flex-col gap-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Google Gemini Service</span>
            <span className="text-xs font-semibold text-slate-300">Status: Loaded via environment</span>
          </div>

          <div className="p-4 bg-slate-950/40 border border-slate-850 rounded-2xl flex flex-col gap-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase">OpenRouter Service</span>
            <span className="text-xs font-semibold text-slate-300">Status: Ready as fallback</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
