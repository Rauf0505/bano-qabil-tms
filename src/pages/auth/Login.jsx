import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ShieldAlert } from 'lucide-react';
import authBg from '../../assets/auth-bg.png';

const Login = () => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Mock authenticating check
    const handleLogin = (e) => {
        e.preventDefault();

        const teamMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
        const user = teamMembers.find(member => member.email === email && member.password === password);

        if (!user) {
            setError('Invalid email or password.');
            return;
        }

        if (user.status === 'inactive') {
            setError('ACCOUNT_INACTIVE');
            return;
        }

        // If fullName is provided, update it
        if (fullName.trim() !== '') {
            user.name = fullName;
            const updatedMembers = teamMembers.map(m => m.id === user.id ? user : m);
            localStorage.setItem('team_members', JSON.stringify(updatedMembers));
        }

        localStorage.setItem('user_profile', JSON.stringify(user));

        // Set logged in flag so App.jsx router knows to redirect to dashboard
        localStorage.setItem('isAuthenticated', 'true');

        // Dispatch event to re-render App.jsx router if needed
        window.dispatchEvent(new Event('storage'));

        // Redirect
        navigate('/');
    };

    return (
        <div className="min-h-screen font-sans text-slate-800 relative">
            {/* Static Background Image */}
            <div
                className="fixed inset-0 z-0 bg-no-repeat bg-center"
                style={{
                    backgroundImage: `url(${authBg})`,
                    backgroundSize: '100% 100%' // Ensures the full picture takes up the desktop screen
                }}
            />

            {/* Scrollable Content Wrapper */}
            <div className="relative z-10 min-h-screen flex items-center justify-end">
                {/* Form Container */}
                <div className="w-full lg:w-[50%] flex flex-col justify-center items-center p-8 sm:p-12 lg:px-24 relative bg-transparent backdrop-blur-none">

                    <div className="w-full max-w-md space-y-8">

                        <div className="flex justify-end mb-12">
                            {/* Logo from the screenshot */}
                            <div className="flex items-center gap-1.5 ml-auto">
                                <span className="text-4xl font-black tracking-tighter">BQ</span>
                                <div className="flex flex-col text-[11px] leading-[1] font-bold">
                                    <span>Creative</span>
                                    <span>Labs</span>
                                </div>
                            </div>
                        </div>

                        <div className="text-center space-y-2 mb-10">
                            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Welcome to BQCLs ITSM!</h1>
                            <p className="text-slate-500 font-medium">Start Managing your staff today!</p>
                        </div>

                        {error && (
                            <div className={`p-4 rounded-xl text-sm font-medium border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${error === 'ACCOUNT_INACTIVE'
                                ? 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm'
                                : 'bg-red-50 text-red-600 border-red-100'
                                }`}>
                                {error === 'ACCOUNT_INACTIVE' ? (
                                    <>
                                        <ShieldAlert size={20} className="flex-shrink-0 text-amber-500" />
                                        <div className="flex flex-col">
                                            <span className="font-bold">Account Inactive</span>
                                            <span className="text-[11px] opacity-80 leading-tight">This account has been disabled by an administrator. Please reach out to your team lead.</span>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle size={18} className="flex-shrink-0" />
                                        <span>{error}</span>
                                    </>
                                )}
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="space-y-5">

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-800">Full Name</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Muhammad Umar Sajid"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all placeholder:text-slate-500 text-sm"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-800">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="umarsajid@bqcreativelabs.com"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all placeholder:text-slate-500 text-sm"
                                    required
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-800">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all placeholder:text-slate-500 text-sm tracking-widest"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    className="w-full bg-[#006A3A] hover:bg-[#005530] text-white py-3.5 rounded-xl text-sm font-bold transition-all shadow-md active:scale-[0.98]"
                                >
                                    Continue
                                </button>
                            </div>

                            <div className="text-center mt-6">
                                <p className="text-[10px] text-slate-500 font-medium tracking-tight">
                                    By clicking on sign up, you agree to NovaCRM's <a href="#" className="hover:text-slate-800 transition-colors">Terms of Service</a> and <a href="#" className="hover:text-slate-800 transition-colors">Privacy Policy</a>
                                </p>
                            </div>

                        </form>

                        <div className="mt-8 p-4 bg-white/60 border border-slate-200/60 rounded-lg backdrop-blur-sm">
                            <h4 className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">Test Accounts:</h4>
                            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 font-mono">
                                <div>admin1 / admin2 @gmail.com</div>
                                <div>trainer1 / trainer2 @gmail.com</div>
                                <div>staff1 / staff2 @gmail.com</div>
                                <div>guest1 / <span className="text-amber-600 font-bold underline">guest2 @gmail.com (Inactive)</span></div>
                                <div className="col-span-2 pt-2 border-t border-slate-200 mt-1">Pass: password123</div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
