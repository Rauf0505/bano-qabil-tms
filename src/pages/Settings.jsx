import { useState, useEffect, useRef } from 'react';
import { Settings as SettingsIcon, User, Palette, Shield, Save, Camera, Bell, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const SettingsPage = () => {
  const { isDark, toggleTheme } = useTheme();

  const [userProfile, setUserProfile] = useState(() => {
    return JSON.parse(localStorage.getItem('user_profile') || '{"role": "Guest", "name": "Guest User", "email": "guest@banoqabil.com"}');
  });

  const [settings, setSettings] = useState({
    name: userProfile.name,
    email: userProfile.email || 'guest@banoqabil.com',
    photo: userProfile.photo || null,
    theme: isDark ? 'dark' : 'light',
    language: 'en',
    notifications: userProfile.notifications || {
      email: true,
      taskAssigned: true,
      taskCompleted: true
    }
  });

  const [originalSettings, setOriginalSettings] = useState(settings);
  const [errors, setErrors] = useState({});
  const [isSaved, setIsSaved] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('user_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      setUserProfile(parsed);
      const newSettings = {
        name: parsed.name || 'Guest User',
        email: parsed.email || 'guest@banoqabil.com',
        photo: parsed.photo || null,
        theme: isDark ? 'dark' : 'light',
        language: 'en',
        notifications: parsed.notifications || {
          email: true,
          taskAssigned: true,
          taskCompleted: true
        }
      };
      setSettings(newSettings);
      setOriginalSettings(newSettings);
    }
  }, [isDark]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings(prev => ({ ...prev, photo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!settings.name.trim()) newErrors.name = 'Full Name is required';
    if (!settings.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(settings.email)) newErrors.email = 'Invalid email address';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      const updatedProfile = {
        ...userProfile,
        name: settings.name,
        email: settings.email,
        photo: settings.photo,
        notifications: settings.notifications
      };
      localStorage.setItem('user_profile', JSON.stringify(updatedProfile));

      // Update in team_members as well so it reflects in all tasks/logs
      const existingMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
      const updatedMembers = existingMembers.map(m => {
        // More robust matching: try ID first, then email, then name
        const isMatch = (userProfile.id && m.id === userProfile.id) ||
          (userProfile.email && m.email === userProfile.email) ||
          (m.name === userProfile.name);

        if (isMatch) {
          return {
            ...m,
            name: settings.name,
            email: settings.email,
            photo: settings.photo
          };
        }
        return m;
      });
      localStorage.setItem('team_members', JSON.stringify(updatedMembers));

      setUserProfile(updatedProfile);
      setOriginalSettings(settings);
      window.dispatchEvent(new Event('storage'));

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(originalSettings);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Settings</h1>
          <p className="text-text-muted">Manage your account and preferences</p>
        </div>
      </div>

      {/* Profile Section */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <User className="w-5 h-5 text-blue-500" />
          </div>
          <h2 className="text-lg font-semibold text-text-bright">Profile</h2>
        </div>

        <div className="flex flex-col md:flex-row gap-8 mb-6">
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-24 h-24 rounded-full border border-blue-500/30 overflow-hidden bg-blue-600/10 flex items-center justify-center text-blue-500 shadow-lg relative group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {settings.photo ? (
                <img src={settings.photo} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10" />
              )}
              <div className="absolute inset-0 bg-black/50 flex item-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-6 h-6 text-white m-auto" />
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handlePhotoUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-blue-500 font-bold hover:underline"
            >
              Change Photo
            </button>
          </div>

          <div className="flex-1 grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Full Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={settings.name}
                onChange={(e) => {
                  setSettings(prev => ({ ...prev, name: e.target.value }));
                  if (errors.name) setErrors(prev => ({ ...prev, name: null }));
                }}
                className={`w-full bg-navy-600 border ${errors.name ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-main transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              {errors.name && <p className="mt-1 text-xs text-red-500 text-right">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Email <span className="text-red-500">*</span></label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => {
                  setSettings(prev => ({ ...prev, email: e.target.value }));
                  if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                }}
                className={`w-full bg-navy-600 border ${errors.email ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-main transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              {errors.email && <p className="mt-1 text-xs text-red-500 text-right">{errors.email}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
            <Bell className="w-5 h-5 text-orange-500" />
          </div>
          <h2 className="text-lg font-semibold text-text-bright">Notifications</h2>
        </div>

        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive email notifications' },
            { key: 'taskAssigned', label: 'Task Assigned', desc: 'When a task is assigned to you' },
            { key: 'taskCompleted', label: 'Task Completed', desc: 'When a task you created is completed' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between p-4 bg-navy-600/30 rounded-lg cursor-pointer hover:bg-navy-700/50 transition-colors">
              <div>
                <p className="text-text-main font-medium">{item.label}</p>
                <p className="text-sm text-text-muted">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={settings.notifications[item.key]}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  notifications: { ...prev.notifications, [item.key]: e.target.checked }
                }))}
                className="w-5 h-5 rounded border-navy-700 bg-navy-600 text-blue-600 focus:ring-blue-500"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Appearance Section */}
      <div className="glass-panel rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
            <Palette className="w-5 h-5 text-purple-500" />
          </div>
          <h2 className="text-lg font-semibold text-text-bright">Appearance</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Theme Preference</label>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setSettings(prev => ({ ...prev, theme: 'dark' }));
                  if (!isDark) toggleTheme();
                }}
                className={`flex-1 p-4 rounded-xl border-2 transition-all ${settings.theme === 'dark' ? 'border-blue-500 bg-blue-500/10' : 'border-navy-700 hover:border-navy-600'
                  }`}
              >
                <div className="w-full h-12 bg-[#0b1121] rounded-lg mb-3 shadow-inner border border-white/5"></div>
                <p className="text-text-bright text-sm font-bold">Dark Mode</p>
                <p className="text-text-muted text-[10px] mt-1">Easier on the eyes in low light</p>
              </button>
              <button
                onClick={() => {
                  setSettings(prev => ({ ...prev, theme: 'light' }));
                  if (isDark) toggleTheme();
                }}
                className={`flex-1 p-4 rounded-xl border-2 transition-all ${settings.theme === 'light' ? 'border-blue-500 bg-blue-500/10' : 'border-navy-700 hover:border-navy-600'
                  }`}
              >
                <div className="w-full h-12 bg-white rounded-lg mb-3 shadow-sm border border-black/5"></div>
                <p className="text-text-bright text-sm font-bold">Light Mode</p>
                <p className="text-text-muted text-[10px] mt-1">Crisp and clear for bright environments</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaved || !hasChanges}
          className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all duration-300 ${isSaved
            ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
            : !hasChanges
              ? 'bg-blue-600 text-white opacity-50 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
            }`}
        >
          {isSaved ? (
            <>
              <Check className="w-5 h-5 animate-in zoom-in duration-300" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Changes
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
