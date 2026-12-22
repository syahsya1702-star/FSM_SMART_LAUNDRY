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

import { IMAGES, INITIAL_MACHINES, INITIAL_USERS, INITIAL_BOOKINGS, INITIAL_PAYMENTS } from './data';
import { getStatusBadgeStyle } from '../utils/getStatusBadgeStyle';
import HomePage from './pages/HomePage';
import StudentUserPage from './pages/StudentPage';
import AdminDashboardPage from './pages/AdminPage';
import DatabaseSchemaPage from './pages/DatabasePage';
import AuthLoginRegisterPage from './pages/AuthPage';

export default function App() {
  // Active Top-Level Page ('home' | 'auth' | 'student' | 'admin' | 'database')
  const [activePage, setActivePage] = useState('home');

  // Core Shared Application State
  const [machines, setMachines] = useState(INITIAL_MACHINES);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);

  useEffect(() => {
  const fetchMachines = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/machines', {
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch machines');
      }

      const result = await response.json();

      if (Array.isArray(result.machines)) {
        setMachines(result.machines);
      }
    } catch (error) {
      console.error('Fetch machines error:', error);
    }
  };

  fetchMachines();
}, []);

  // Authentication State (null | { role: 'student' | 'admin', student_id, full_name, kolej_block, username })
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [pendingRedirectPage, setPendingRedirectPage] = useState(null);

  // Active logged-in student simulation
  const [activeStudentId, setActiveStudentId] = useState('2024881920');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastNotification, setToastNotification] = useState(null);

  // Guarded navigation handler so protected pages route through Sign In if unauthenticated
  const handleNavigate = (targetPage) => {
    if (targetPage === 'student') {
      if (!currentUser || currentUser.role !== 'student') {
        setPendingRedirectPage('student');
        setActivePage('auth');
        return;
      }
    }
    if (targetPage === 'admin') {
      if (!currentUser || currentUser.role !== 'admin') {
        setPendingRedirectPage('admin');
        setActivePage('auth');
        return;
      }
    }
    setActivePage(targetPage);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActivePage('home');
    showToast('Signed Out', 'You have securely logged out of FSM SmartLaundry.');
  };

  // Live countdown ticker every 15 seconds (simulated real-time updates)
  useEffect(() => {
    const interval = setInterval(() => {
      setMachines((prev) =>
        prev.map((m) => {
          if (m.remaining_minutes > 1) {
            const nextMins = m.remaining_minutes - 1;
            // Automatically switch to Standby Alert when within 5 minutes of finishing
            const nextStatus =
              nextMins <= 5 && (m.status === 'In Use' || m.status === 'In Queue')
                ? 'Standby Alert'
                : m.status;
            return { ...m, remaining_minutes: nextMins, status: nextStatus };
          }
          if (m.remaining_minutes === 1) {
            return { ...m, remaining_minutes: 0, status: 'Available' };
          }
          return m;
        })
      );
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // Audio chime synthesizer using Web Audio API
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14); // A5
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch (e) {
      // Ignore audio errors if browser blocks autoplay
    }
  };

  const showToast = (title, message, type = 'success') => {
    setToastNotification({ title, message, type });
    setTimeout(() => {
      setToastNotification((prev) => (prev && prev.title === title ? null : prev));
    }, 4500);
  };

  // Derived metrics for Home & Admin pages
  const summaryStats = useMemo(() => {
    const washers = machines.filter((m) => m.machine_type === 'Washer');
    const dryers = machines.filter((m) => m.machine_type === 'Dryer');
    const availWashers = washers.filter((m) => m.status === 'Available').length;
    const availDryers = dryers.filter((m) => m.status === 'Available').length;
    const activeStandbyAlerts = bookings.filter((b) => b.status === 'Standby Alert').length;
    const paidPayments = payments.filter((p) => p.payment_status === 'Paid');
    const totalRevenue = paidPayments.reduce((sum, p) => sum + Number(p.amount_rm || 0), 0);

    return {
      totalWashers: washers.length,
      totalDryers: dryers.length,
      availWashers,
      availDryers,
      activeStandbyAlerts,
      totalRevenue
    };
  }, [machines, bookings, payments]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Toast Notification Banner */}
      {toastNotification && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md bg-white border-l-4 border-[#4B0082] shadow-2xl rounded-xl p-4 flex items-start gap-3 transition-all">
          <div className="p-2 rounded-lg bg-purple-100 text-[#4B0082]">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-slate-900">{toastNotification.title}</h4>
            <p className="text-xs text-slate-600 mt-0.5">{toastNotification.message}</p>
          </div>
          <button
            onClick={() => setToastNotification(null)}
            className="text-slate-400 hover:text-slate-700 p-1"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TOP NAVIGATION BAR WITH QUICK ROLE-SWITCHER */}
      <header className="sticky top-0 z-40 bg-[#4B0082] text-white shadow-lg border-b border-purple-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between py-3 gap-3">
            {/* Brand Identity */}
            <div
              onClick={() => setActivePage('home')}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-xl bg-amber-400 text-[#4B0082] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <WashingMachine className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-tight text-base sm:text-lg text-white">
                    FSM SmartLaundry
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-[#4B0082] rounded-full">
                    UiTM Puncak Perdana
                  </span>
                </div>
                <p className="text-xs text-purple-200">
                  Faculty of Information Science • Kolej Kediaman Virtual Queue
                </p>
              </div>
            </div>

            {/* Strict 4-Page Navigation Bar */}
            <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-purple-950/60 p-1.5 rounded-xl border border-purple-700/60">
              <button
                onClick={() => handleNavigate('home')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activePage === 'home'
                    ? 'bg-amber-400 text-[#4B0082] shadow-sm'
                    : 'text-purple-100 hover:bg-purple-800/70'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>

              <button
                onClick={() => handleNavigate('student')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all relative ${
                  activePage === 'student'
                    ? 'bg-amber-400 text-[#4B0082] shadow-sm'
                    : 'text-purple-100 hover:bg-purple-800/70'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Student User Page</span>
                {summaryStats.activeStandbyAlerts > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                    {summaryStats.activeStandbyAlerts}
                  </span>
                )}
              </button>

              <button
                onClick={() => handleNavigate('admin')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activePage === 'admin'
                    ? 'bg-amber-400 text-[#4B0082] shadow-sm'
                    : 'text-purple-100 hover:bg-purple-800/70'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Admin Page</span>
              </button>

              <button
                onClick={() => handleNavigate('database')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                  activePage === 'database'
                    ? 'bg-amber-400 text-[#4B0082] shadow-sm'
                    : 'text-purple-100 hover:bg-purple-800/70'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>SQL &amp; phpMyAdmin Code</span>
              </button>

              {currentUser ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition-all cursor-pointer"
                  title={`Signed in as ${currentUser.full_name}`}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout ({currentUser.role === 'admin' ? 'Admin' : currentUser.student_id})</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setPendingRedirectPage(null);
                    setActivePage('auth');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activePage === 'auth'
                      ? 'bg-amber-400 text-[#4B0082] shadow-sm'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* MAIN PAGE VIEWPORT (Strictly Separated Pages) */}
      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            summaryStats={summaryStats}
            machines={machines}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'auth' && (
          <AuthLoginRegisterPage
            users={users}
            setUsers={setUsers}
            pendingRedirectPage={pendingRedirectPage}
            onLoginSuccess={(authenticatedUser) => {
              setCurrentUser(authenticatedUser);
              if (authenticatedUser.role === 'student') {
                setActiveStudentId(authenticatedUser.student_id);
                setActivePage('student');
              } else {
                setActivePage('admin');
              }
              setPendingRedirectPage(null);
            }}
            showToast={showToast}
          />
        )}

        {activePage === 'student' && (
          <StudentUserPage
            machines={machines}
            setMachines={setMachines}
            users={users}
            bookings={bookings}
            setBookings={setBookings}
            payments={payments}
            setPayments={setPayments}
            activeStudentId={activeStudentId}
            setActiveStudentId={setActiveStudentId}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            playChime={playChime}
            showToast={showToast}
            currentUser={currentUser}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboardPage
            machines={machines}
            setMachines={setMachines}
            users={users}
            setUsers={setUsers}
            bookings={bookings}
            setBookings={setBookings}
            payments={payments}
            setPayments={setPayments}
            playChime={playChime}
            showToast={showToast}
          />
        )}

        {activePage === 'database' && <DatabaseSchemaPage showToast={showToast} />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-bold text-white text-sm">
              FSM Puncak Perdana Smart Laundry Management System
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Faculty of Information Science (FSKM/FPM), UiTM Cawangan Selangor, Kampus Puncak Perdana
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-3 py-1 rounded-full bg-purple-950 text-amber-300 border border-purple-700">
              Kolej Jasmine &amp; Kolej Casuarina
            </span>
            <span className="text-slate-400">Zero Physical Waiting Hours Initiative</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
