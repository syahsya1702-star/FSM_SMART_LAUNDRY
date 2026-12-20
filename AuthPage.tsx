import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  WashingMachine,
  Wind,
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Wrench,
  CreditCard,
  QrCode,
  Building2,
  Wallet,
  Plus,
  Edit3,
  Trash2,
  Database,
  Code2,
  Copy,
  Check,
  ShieldCheck,
  UserCheck,
  Home,
  BarChart3,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  RefreshCw,
  Receipt,
  Search,
  Filter,
  X,
  Play,
  Users,
  DollarSign,
  TrendingDown,
  MapPin,
  Lock,
  LogIn,
  LogOut,
  UserPlus,
  KeyRound,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

import { IMAGES, INITIAL_MACHINES, INITIAL_USERS, INITIAL_BOOKINGS, INITIAL_PAYMENTS, getStatusBadgeStyle } from '../data';
import { SafeLaundryImage } from '../components/SafeLaundryImage';

export default function AuthLoginRegisterPage({
  users,
  setUsers,
  pendingRedirectPage,
  onLoginSuccess,
  showToast
}) {
  // Role tab: 'student' | 'admin'
  const [selectedRole, setSelectedRole] = useState(
    pendingRedirectPage === 'admin' ? 'admin' : 'student'
  );
  // Mode tab for students: 'signin' | 'signup'
  const [authMode, setAuthMode] = useState('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Student Sign-In Fields
  const [studentLoginId, setStudentLoginId] = useState('2024881920');
  const [studentLoginPassword, setStudentLoginPassword] = useState('password');

  // Student Sign-Up (Register) Fields
  const [regStudentId, setRegStudentId] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regKolejBlock, setRegKolejBlock] = useState('Kolej Jasmine (Blok J1)');
  const [regPassword, setRegPassword] = useState('');

  // Admin Sign-In Fields (Required: username = admin, password = 123456)
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  useEffect(() => {
    if (pendingRedirectPage === 'admin') {
      setSelectedRole('admin');
      setAuthMode('signin');
    } else if (pendingRedirectPage === 'student') {
      setSelectedRole('student');
    }
    setErrorMsg('');
  }, [pendingRedirectPage]);

  // Handle Student Sign In
 
const handleStudentSignIn = async (e) => {
  e.preventDefault();
  setErrorMsg('');

  const cleanId = studentLoginId.trim();

  if (!cleanId || !studentLoginPassword.trim()) {
    setErrorMsg('Please enter your UiTM Student ID and Password.');
    return;
  }

  try {
    const response = await fetch('http://127.0.0.1:8000/api/student-login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        student_id: cleanId,
        password: studentLoginPassword,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      setErrorMsg(data.message || 'Invalid Student ID or password.');
      return;
    }

    const existingUser = data.user;

    showToast(
      `Welcome back, ${existingUser.full_name}!`,
      `Signed in as Student (${existingUser.student_id}).`
    );

    onLoginSuccess({
      role: 'student',
      user_id: existingUser.user_id,
      student_id: existingUser.student_id,
      full_name: existingUser.full_name,
      kolej_block: existingUser.kolej_block,
    });

  } catch (error) {
    console.error('Student login error:', error);
    setErrorMsg('Unable to connect to server. Please try again.');
  }
};


  // Handle New Student Registration (Sign Up)
const handleStudentSignUp = async (e) => {
  e.preventDefault();
  setErrorMsg('');

  const cleanId = regStudentId.trim();
  const cleanName = regFullName.trim();

  if (!cleanId || !cleanName || !regPassword.trim()) {
    setErrorMsg('All fields are required to create a Kolej Kediaman laundry account.');
    return;
  }

  try {
    const response = await fetch('http://127.0.0.1:8000/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        student_id: cleanId,
        full_name: cleanName,
        email: regEmail.trim(),
        password: regPassword,
        kolej_block: regKolejBlock,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 422) {
        const firstError = Object.values(data.errors || {}).flat()[0];
        setErrorMsg(firstError || data.message || 'Registration failed.');
      } else {
        setErrorMsg(data.message || 'Unable to create student account.');
      }
      return;
    }

    const newStudentRecord = data.user;

    showToast(
      'Student Account Created!',
      `Welcome ${newStudentRecord.full_name}! Redirecting you to the Student Laundry Portal.`
    );

    onLoginSuccess({
      role: 'student',
      user_id: newStudentRecord.user_id,
      student_id: newStudentRecord.student_id,
      full_name: newStudentRecord.full_name,
      kolej_block: newStudentRecord.kolej_block,
    });

  } catch (error) {
    console.error('Student registration error:', error);
    setErrorMsg('Unable to connect to server. Please try again.');
  }
};


  // Handle Admin Sign In (Username: admin, Password: 123456)
  const handleAdminSignIn = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (adminUsername.trim() === 'admin' && adminPassword === '123456') {
      showToast(
        'Admin Authenticated',
        'Welcome to the Kolej Kediaman FSM Management Console.'
      );
      onLoginSuccess({
        role: 'admin',
        username: 'admin',
        full_name: 'Kolej Kediaman Administrator'
      });
    } else {
      setErrorMsg('Invalid Admin credentials. Use username "admin" and password "123456".');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding & Campus Info Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#4B0082] via-purple-900 to-slate-900 text-white p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-[#4B0082] text-xs font-extrabold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              UiTM Puncak Perdana Auth
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              FSM SmartLaundry Portal Access
            </h1>
            <p className="text-xs sm:text-sm text-purple-200 leading-relaxed">
              Sign in as an FSM Student to join virtual washer/dryer queues and receive Standby
              Alerts, or sign in as a Kolej Administrator to manage machines and revenue analytics.
            </p>
          </div>

          {/* Quick Credential Reference Card */}
          <div className="mt-8 space-y-3 bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/15 text-xs">
            <p className="font-bold text-amber-300 uppercase tracking-wider text-[11px]">
              Demo Access Credentials
            </p>
            <div className="space-y-1.5 text-purple-100">
              <p>
                <strong className="text-white">Student Demo ID:</strong>{' '}
                <code className="bg-purple-950 px-1.5 py-0.5 rounded font-mono">2024881920</code>{' '}
                (Pass: <code className="bg-purple-950 px-1.5 py-0.5 rounded font-mono">password</code>)
              </p>
              <p>
                <strong className="text-amber-300">Admin Username:</strong>{' '}
                <code className="bg-purple-950 px-1.5 py-0.5 rounded font-mono">admin</code> •{' '}
                <strong className="text-amber-300">Password:</strong>{' '}
                <code className="bg-purple-950 px-1.5 py-0.5 rounded font-mono">123456</code>
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          {/* Role Switcher Tabs: Student User vs Admin */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setSelectedRole('student');
                setErrorMsg('');
              }}
              className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                selectedRole === 'student'
                  ? 'bg-[#4B0082] text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Student Portal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedRole('admin');
                setAuthMode('signin');
                setErrorMsg('');
              }}
              className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                selectedRole === 'admin'
                  ? 'bg-amber-400 text-[#4B0082] shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Admin Login</span>
            </button>
          </div>

          {/* Error Alert Banner */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STUDENT ROLE VIEW (SIGN IN OR REGISTER) */}
          {selectedRole === 'student' && (
            <div className="space-y-5">
              {/* Sub-toggle between Sign In and Sign Up */}
              <div className="flex items-center gap-4 border-b border-slate-200 pb-3">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setErrorMsg('');
                  }}
                  className={`text-sm font-extrabold pb-1 border-b-2 transition-all cursor-pointer ${
                    authMode === 'signin'
                      ? 'border-[#4B0082] text-[#4B0082]'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Student Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setErrorMsg('');
                  }}
                  className={`text-sm font-extrabold pb-1 border-b-2 transition-all cursor-pointer ${
                    authMode === 'signup'
                      ? 'border-[#4B0082] text-[#4B0082]'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Create Student Account (Sign Up)
                </button>
              </div>

              {authMode === 'signin' ? (
                <form onSubmit={handleStudentSignIn} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      UiTM Matric / Student ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentLoginId}
                      onChange={(e) => setStudentLoginId(e.target.value)}
                      placeholder="e.g. 2024881920"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Student Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={studentLoginPassword}
                        onChange={(e) => setStudentLoginPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStudentLoginId('2024881920');
                        setStudentLoginPassword('password');
                      }}
                      className="text-[#4B0082] font-bold hover:underline cursor-pointer"
                    >
                      Auto-fill Demo Student (Nurul Aina)
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('signup')}
                      className="text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                    >
                      New student? Register here &rarr;
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-[#4B0082] hover:bg-purple-800 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-amber-400" />
                    <span>Sign In to Student Laundry Portal</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleStudentSignUp} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        UiTM Student ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={regStudentId}
                        onChange={(e) => setRegStudentId(e.target.value)}
                        placeholder="e.g. 2025112233"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Kolej Kediaman Block *
                      </label>
                      <select
                        value={regKolejBlock}
                        onChange={(e) => setRegKolejBlock(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                      >
                        <option value="Kolej Jasmine (Blok J1)">Kolej Jasmine (Blok J1)</option>
                        <option value="Kolej Jasmine (Blok J2)">Kolej Jasmine (Blok J2)</option>
                        <option value="Kolej Jasmine (Blok J3)">Kolej Jasmine (Blok J3)</option>
                        <option value="Kolej Casuarina (Blok C1)">Kolej Casuarina (Blok C1)</option>
                        <option value="Kolej Casuarina (Blok C2)">Kolej Casuarina (Blok C2)</option>
                        <option value="Kolej Casuarina (Blok C3)">Kolej Casuarina (Blok C3)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name (As per UiTM Student Card) *
                    </label>
                    <input
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="e.g. Aiman Hakim Bin Ismail"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        UiTM Student Email
                      </label>
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="2025112233@student.uitm.edu.my"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Create Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#4B0082] font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Complete Registration &amp; Enter Portal</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ADMIN ROLE VIEW (USERNAME: admin, PASSWORD: 123456) */}
          {selectedRole === 'admin' && (
            <form onSubmit={handleAdminSignIn} className="space-y-4">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Administrator Console Sign In
                </h2>
                <p className="text-xs text-slate-500">
                  Restricted to Kolej Kediaman FSM Puncak Perdana Staff
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin Username *
                </label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs bg-amber-50 p-3 rounded-xl border border-amber-200">
                <span className="text-amber-900">
                  Default Admin: <strong>admin</strong> / <strong>123456</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAdminUsername('admin');
                    setAdminPassword('123456');
                  }}
                  className="text-[#4B0082] font-extrabold hover:underline cursor-pointer"
                >
                  Auto-fill Admin
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#4B0082] hover:bg-purple-800 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Lock className="w-4 h-4 text-amber-400" />
                <span>Sign In to Admin Dashboard</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
