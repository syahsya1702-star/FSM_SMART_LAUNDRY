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

export default function StudentUserPage({
  machines,
  setMachines,
  users,
  bookings,
  setBookings,
  payments,
  setPayments,
  activeStudentId,
  setActiveStudentId,
  soundEnabled,
  setSoundEnabled,
  playChime,
  showToast,
  currentUser
}) {
  // Filter bookings belonging to active student
  const studentBookings = useMemo(
    () => bookings.filter((b) => b.student_id === activeStudentId),
    [bookings, activeStudentId]
  );

  // Check if any of the student's queued machines is in Standby Alert or within 5 mins
  const standbyBookings = useMemo(
    () =>
      studentBookings.filter(
        (b) => b.status === 'Standby Alert' || (b.status === 'Queued' && b.estimated_wait_mins <= 5)
      ),
    [studentBookings]
  );

  // Booking & Checkout Form State
  const currentStudentProfile =
  currentUser || users.find((u) => u.student_id === activeStudentId) || users[0];

  const [studentIdInput, setStudentIdInput] = useState(currentStudentProfile.student_id);
  const [studentNameInput, setStudentNameInput] = useState(currentStudentProfile.full_name);
  const [kolejBlock, setKolejBlock] = useState(currentStudentProfile.kolej_block);
  const [selectedMachineId, setSelectedMachineId] = useState(1);
  const [timeSlot, setTimeSlot] = useState('02:30 PM - 03:15 PM');
  const [paymentMethod, setPaymentMethod] = useState('DuitNow QR');
  const [fpxBank, setFpxBank] = useState('Maybank2u');
  const [ewalletProvider, setEwalletProvider] = useState("Touch 'n Go eWallet");
  const [cardLast4, setCardLast4] = useState('4821');
  const [machineFilter, setMachineFilter] = useState('ALL');

  // Digital Receipt Modal State
  const [latestReceipt, setLatestReceipt] = useState(null);

  // Edit Existing Student Booking Modal State
  const [editingBooking, setEditingBooking] = useState(null);

  // Sync form fields when switching active demo student
  useEffect(() => {
    const found = users.find((u) => u.student_id === activeStudentId);
    if (found) {
      setStudentIdInput(found.student_id);
      setStudentNameInput(found.full_name);
      setKolejBlock(found.kolej_block);
    }
  }, [activeStudentId, users]);

  // Action: One-click "I'm Here • Start Machine Now" on Standby Alert Banner
  const handleStartMachineFromStandby = (booking) => {
    playChime();
    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === booking.booking_id
          ? { ...b, status: 'Active', estimated_wait_mins: 0, queue_position: 0 }
          : b
      )
    );
    setMachines((prev) =>
      prev.map((m) =>
        m.machine_id === booking.machine_id
          ? {
              ...m,
              status: 'In Use',
              remaining_minutes: m.machine_type === 'Washer' ? 45 : 40
            }
          : m
      )
    );
    showToast(
      `Machine ${booking.machine_code} Started!`,
      'Cycle timer is now running. Zero physical waiting time achieved!'
    );
  };

  
// Action: Create New Student Booking + Payment Checkout
const handleCreateStudentBooking = async (e) => {
  e.preventDefault();

  const targetMachine = machines.find(
    (m) => m.machine_id === Number(selectedMachineId)
  );

  if (!targetMachine) return;

  if (targetMachine.status === 'Maintenance') {
    showToast(
      'Machine Under Maintenance',
      `${targetMachine.machine_code} is currently unavailable. Please select another unit.`
    );
    return;
  }

  const isImmediate = targetMachine.status === 'Available';

  const resolvedMethod =
    paymentMethod === 'eWallet' ? ewalletProvider : paymentMethod;

  const txPrefix =
    resolvedMethod === 'DuitNow QR'
      ? 'DNQ'
      : resolvedMethod === 'FPX Online Banking'
      ? 'FPX'
      : resolvedMethod.includes('Touch')
      ? 'TNG'
      : 'CRD';

  const txRef = `${txPrefix}-UITM-${Math.floor(
    100000 + Math.random() * 900000
  )}`;

  // Prepare data for Laravel API
  const bookingData = {
    user_id: currentStudentProfile.user_id,
    machine_id: targetMachine.machine_id,
    queue_position: isImmediate ? 0 : 1,
    scheduled_time: timeSlot,
    estimated_wait_mins: isImmediate
      ? 0
      : Math.max(4, targetMachine.remaining_minutes),
    status: isImmediate ? 'Standby Alert' : 'Queued',
    standby_notified: isImmediate,
    amount_rm: Number(targetMachine.price_rm),
    payment_method: resolvedMethod,
    transaction_ref: txRef
  };

  try {
    const response = await fetch(
      'http://127.0.0.1:8000/api/student-bookings',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(bookingData)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error('Booking API error:', result);

      showToast(
        'Booking Failed',
        result.message || 'Unable to save booking and payment.'
      );
      return;
    }

    // Use actual records returned by Laravel
    const savedBooking = result.data.booking;
    const savedPayment = result.data.payment;

    // Add frontend display information
    const newBooking = {
      ...savedBooking,
      student_id: studentIdInput.trim() || activeStudentId,
      student_name:
        studentNameInput.trim() || currentStudentProfile.full_name,
      kolej_block: kolejBlock,
      machine_code: targetMachine.machine_code,
      payment_method: resolvedMethod,
      bank_name:
        paymentMethod === 'FPX Online Banking' ? fpxBank : undefined,
      amount_rm: savedPayment.amount_rm
    };

    const newPayment = {
      ...savedPayment,
      student_id: newBooking.student_id,
      student_name: newBooking.student_name
    };

    // Update React states only after successful database save
    setBookings((prev) => [newBooking, ...prev]);
    setPayments((prev) => [newPayment, ...prev]);

    // Update machine status dynamically
    setMachines((prev) =>
      prev.map((m) => {
        if (m.machine_id !== targetMachine.machine_id) return m;

        if (m.status === 'Available') {
          return {
            ...m,
            status: 'Standby Alert',
            remaining_minutes: 5
          };
        }

        return { ...m, status: 'In Queue' };
      })
    );

    if (studentIdInput.trim()) {
      setActiveStudentId(studentIdInput.trim());
    }

    playChime();

    setLatestReceipt({
      booking: newBooking,
      payment: newPayment
    });

    showToast(
      `Booking Confirmed (${targetMachine.machine_code})`,
      `Paid RM ${Number(savedPayment.amount_rm).toFixed(2)} via ${resolvedMethod}. Ref: ${txRef}`
    );

  } catch (error) {
    console.error('Create booking error:', error);

    showToast(
      'Connection Error',
      'Unable to connect to the server. Please try again.'
    );
  }
};


  // Action: Save Edited Student Booking
  const handleSaveEditedBooking = (e) => {
    e.preventDefault();
    if (!editingBooking) return;

    const oldBooking = bookings.find((b) => b.booking_id === editingBooking.booking_id);
    const newMachine = machines.find((m) => m.machine_id === Number(editingBooking.machine_id));

    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === editingBooking.booking_id
          ? {
              ...b,
              machine_id: newMachine.machine_id,
              machine_code: newMachine.machine_code,
              scheduled_time: editingBooking.scheduled_time,
              payment_method: editingBooking.payment_method
            }
          : b
      )
    );

    setPayments((prev) =>
      prev.map((p) =>
        p.booking_id === editingBooking.booking_id
          ? { ...p, payment_method: editingBooking.payment_method }
          : p
      )
    );

    // Free old machine if changed
    if (oldBooking && oldBooking.machine_id !== newMachine.machine_id) {
      setMachines((prev) =>
        prev.map((m) => {
          if (m.machine_id === oldBooking.machine_id && m.status !== 'In Use') {
            return { ...m, status: 'Available', remaining_minutes: 0 };
          }
          if (m.machine_id === newMachine.machine_id && m.status === 'Available') {
            return { ...m, status: 'Standby Alert', remaining_minutes: 5 };
          }
          return m;
        })
      );
    }

    setEditingBooking(null);
    showToast(
      'Booking Updated',
      `Updated to ${newMachine.machine_code} (${editingBooking.scheduled_time})`
    );
  };

  // Action: Delete / Cancel Student Booking with real-time machine release & payment refund
  
const handleCancelStudentBooking = async (booking) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/student-bookings/${booking.booking_id}/cancel`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }
    );

    const result = await response.json();

    if (!response.ok) {
      showToast(
        'Cancellation Failed',
        result.message || 'Unable to cancel booking.'
      );
      return;
    }

    // Update booking status without deleting its history
    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === booking.booking_id
          ? { ...b, status: 'Cancelled' }
          : b
      )
    );

    // Update payment status
    setPayments((prev) =>
      prev.map((p) =>
        p.booking_id === booking.booking_id
          ? { ...p, payment_status: 'Refunded' }
          : p
      )
    );

    // Release machine
    setMachines((prev) =>
      prev.map((m) =>
        m.machine_id === booking.machine_id
          ? { ...m, status: 'Available', remaining_minutes: 0 }
          : m
      )
    );

    showToast(
      `Booking #${booking.booking_id} Cancelled`,
      `Machine ${booking.machine_code} is now Available and RM ${Number(
        booking.amount_rm
      ).toFixed(2)} has been marked as refunded.`
    );

  } catch (error) {
    console.error('Cancel booking error:', error);

    showToast(
      'Connection Error',
      'Unable to connect to the server.'
    );
  }
};
  const filteredMachines = useMemo(() => {
    if (machineFilter === 'ALL') return machines;
    return machines.filter((m) => m.machine_type === machineFilter);
  }, [machines, machineFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Student Header Bar & Active Student Switcher */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-[#4B0082]">
              Student Portal
            </span>
            <span className="text-xs text-slate-500">Kolej Kediaman FSM Puncak Perdana</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            Welcome, {currentStudentProfile.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Matric ID: <span className="font-mono font-bold">{activeStudentId}</span> •{' '}
            {currentStudentProfile.kolej_block}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Student Account Switcher for Testing */}
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-600">Active Student:</span>
            <select
              value={activeStudentId}
              onChange={(e) => setActiveStudentId(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#4B0082] focus:outline-none"
            >
              {users
                .filter((u) => u.role === 'student')
                .map((u) => (
                  <option key={u.student_id} value={u.student_id}>
                    {u.student_id} ({u.full_name.split(' ')[0]})
                  </option>
                ))}
            </select>
          </div>

          {/* Audio Chime Toggle */}
          <button
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playChime();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-purple-50 text-[#4B0082] border-purple-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>Chime {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* PROMINENT QUEUE STANDBY ALERT SYSTEM BANNER */}
      {standbyBookings.length > 0 ? (
        <div className="bg-gradient-to-r from-[#4B0082] via-purple-800 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 shadow-xl border-2 border-amber-400">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="relative p-3.5 rounded-2xl bg-amber-400 text-[#4B0082] shadow-lg shrink-0">
                <Bell className="w-7 h-7 animate-bounce" />
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 text-white text-xs font-extrabold flex items-center justify-center border-2 border-white">
                  {standbyBookings.length}
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#4B0082] text-xs font-extrabold uppercase tracking-wider">
                    Standby Alert Active
                  </span>
                  <span className="text-xs text-amber-200 font-medium">
                    Machine Ready / &le; 5 Mins Remaining
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold mt-1">
                  Your Queued Machine ({standbyBookings[0].machine_code}) is Ready for Loading!
                </h2>
                <p className="text-xs sm:text-sm text-purple-100 mt-1">
                  Head down to Pusat Dobi Siswa now. Tap the button on the right once you load your
                  clothes to start your cycle immediately.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {standbyBookings.map((sb) => (
                <button
                  key={sb.booking_id}
                  onClick={() => handleStartMachineFromStandby(sb)}
                  className="px-5 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#4B0082] font-extrabold text-sm shadow-lg flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>I&apos;m Here • Start {sb.machine_code} Now</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-100 text-[#4B0082]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Standby Alert Monitor Active</p>
              <p className="text-xs text-slate-600">
                You will be alerted automatically when your booked machine is within 5 minutes of
                finishing.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-white border border-purple-200 text-xs font-bold text-[#4B0082]">
            0 Pending Alerts
          </span>
        </div>
      )}

      {/* LIVE MACHINE MONITORING GRID (6 WASHERS W01-W07 & 6 DRYERS D01-D06) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Live Machine Telemetry (12 Units)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Click any available or queued machine card to pre-select it in the booking form below.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
            {[
              { id: 'ALL', label: 'All (12)' },
              { id: 'Washer', label: 'Washers (W01–W07)' },
              { id: 'Dryer', label: 'Dryers (D01–D06)' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMachineFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  machineFilter === tab.id
                    ? 'bg-[#4B0082] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Color Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs bg-white px-4 py-2.5 rounded-xl border border-slate-200">
          <span className="font-bold text-slate-700">Status Legend:</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span> Standby Alert (&le;5m)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> In Queue
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> In Use / Maintenance
          </span>
        </div>

        {/* 12-Machine Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredMachines.map((machine) => {
            const style = getStatusBadgeStyle(machine.status);
            const isSelected = Number(selectedMachineId) === machine.machine_id;
            return (
              <div
                key={machine.machine_id}
                onClick={() => {
                  if (machine.status !== 'Maintenance') {
                    setSelectedMachineId(machine.machine_id);
                  }
                }}
                className={`bg-white rounded-2xl overflow-hidden border-2 transition-all shadow-sm cursor-pointer flex flex-col ${
                  style.cardBorder
                } ${isSelected ? 'ring-4 ring-amber-400/60' : ''}`}
              >
                <div className="relative h-36 bg-slate-100">
                  <SafeLaundryImage
                    src={machine.image_url}
                    alt={`${machine.machine_code} ${machine.machine_type}`}
                    type={machine.machine_type.toLowerCase()}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-950/80 text-white font-mono font-extrabold text-sm backdrop-blur-sm">
                    {machine.machine_code}
                  </div>
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-amber-400 text-[#4B0082] font-extrabold text-xs shadow">
                    RM {Number(machine.price_rm).toFixed(2)}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      {machine.machine_type === 'Washer' ? (
                        <WashingMachine className="w-3.5 h-3.5 text-[#4B0082]" />
                      ) : (
                        <Wind className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      {machine.machine_type}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${style.bg}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`}></span>
                      {machine.status}
                    </span>
                  </div>

                  {/* Live Countdown Timer */}
                  <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Countdown:</span>
                    <span className="font-mono font-extrabold text-sm text-slate-900">
                      {machine.status === 'Available'
                        ? '00:00 (Ready)'
                        : machine.status === 'Maintenance'
                        ? 'Offline'
                        : `${String(machine.remaining_minutes).padStart(2, '0')}:00 mins`}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={machine.status === 'Maintenance'}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMachineId(machine.machine_id);
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-colors ${
                      machine.status === 'Maintenance'
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : isSelected
                        ? 'bg-amber-400 text-[#4B0082]'
                        : 'bg-[#4B0082] hover:bg-purple-800 text-white'
                    }`}
                  >
                    {machine.status === 'Maintenance'
                      ? 'Under Maintenance'
                      : isSelected
                      ? 'Selected for Checkout ✓'
                      : machine.status === 'Available'
                      ? 'Select & Book Now'
                      : 'Join Virtual Queue'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* BOOKING, VIRTUAL QUEUE & MALAYSIAN PAYMENT CHECKOUT + MY BOOKINGS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 6 Cols: Booking & Malaysian Payment Checkout */}
        <section className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Cashless Checkout
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">
              Book Machine / Join Virtual Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Instant confirmation with Malaysian Payment Gateway &amp; digital receipt
            </p>
          </div>

          <form onSubmit={handleCreateStudentBooking} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  UiTM Student ID *
                </label>
                <input
                  type="text"
                  required
                  value={studentIdInput}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  placeholder="e.g. 2024881920"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kolej Kediaman Block *
                </label>
                <select
                  value={kolejBlock}
                  onChange={(e) => setKolejBlock(e.target.value)}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Machine (W01–D07) *
                </label>
                <select
                  value={selectedMachineId}
                  onChange={(e) => setSelectedMachineId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                >
                  {machines.map((m) => (
                    <option
                      key={m.machine_id}
                      value={m.machine_id}
                      disabled={m.status === 'Maintenance'}
                    >
                      {m.machine_code} ({m.machine_type}) — {m.status} (RM{' '}
                      {Number(m.price_rm).toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Time Slot *
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#4B0082] focus:outline-none"
                >
                  <option value="02:00 PM - 02:45 PM">02:00 PM - 02:45 PM (Now)</option>
                  <option value="02:30 PM - 03:15 PM">02:30 PM - 03:15 PM</option>
                  <option value="03:30 PM - 04:15 PM">03:30 PM - 04:15 PM</option>
                  <option value="05:00 PM - 05:45 PM">05:00 PM - 05:45 PM (Peak)</option>
                  <option value="08:30 PM - 09:15 PM">08:30 PM - 09:15 PM (Night)</option>
                </select>
              </div>
            </div>

            {/* Malaysian Payment Method Selector */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Select Malaysian Payment Method (RM 4.00) *
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'DuitNow QR', label: 'DuitNow QR', icon: <QrCode className="w-4 h-4" /> },
                  {
                    id: 'FPX Online Banking',
                    label: 'FPX Online Banking',
                    icon: <Building2 className="w-4 h-4" />
                  },
                  {
                    id: 'eWallet',
                    label: "TnG eWallet / GrabPay",
                    icon: <Wallet className="w-4 h-4" />
                  },
                  {
                    id: 'MyDebit / Credit Card',
                    label: 'MyDebit / Card',
                    icon: <CreditCard className="w-4 h-4" />
                  }
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3 rounded-xl border-2 text-left flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                      paymentMethod === pm.id
                        ? 'border-[#4B0082] bg-purple-50 text-[#4B0082]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {pm.icon}
                    <span>{pm.label}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic Payment Method Sub-Panel */}
              {paymentMethod === 'DuitNow QR' && (
                <div className="bg-pink-50/70 border border-pink-200 rounded-xl p-4 flex items-center gap-4">
                  {/* Clean Inline SVG DuitNow QR Code */}
                  <div className="w-24 h-24 bg-white p-2 rounded-xl border-2 border-pink-500 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <rect x="5" y="5" width="28" height="28" fill="#be185d" />
                      <rect x="11" y="11" width="16" height="16" fill="#fff" />
                      <rect x="15" y="15" width="8" height="8" fill="#be185d" />
                      <rect x="67" y="5" width="28" height="28" fill="#be185d" />
                      <rect x="73" y="11" width="16" height="16" fill="#fff" />
                      <rect x="77" y="15" width="8" height="8" fill="#be185d" />
                      <rect x="5" y="67" width="28" height="28" fill="#be185d" />
                      <rect x="11" y="73" width="16" height="16" fill="#fff" />
                      <rect x="15" y="77" width="8" height="8" fill="#be185d" />
                      <rect x="42" y="12" width="8" height="8" fill="#1e293b" />
                      <rect x="42" y="28" width="16" height="8" fill="#1e293b" />
                      <rect x="12" y="44" width="16" height="8" fill="#1e293b" />
                      <rect x="40" y="42" width="20" height="16" rx="3" fill="#be185d" />
                      <text
                        x="50"
                        y="53"
                        textAnchor="middle"
                        fill="#fff"
                        fontSize="7"
                        fontWeight="bold"
                      >
                        DUITNOW
                      </text>
                      <rect x="68" y="44" width="12" height="12" fill="#1e293b" />
                      <rect x="44" y="68" width="10" height="10" fill="#1e293b" />
                      <rect x="65" y="68" width="25" height="8" fill="#1e293b" />
                      <rect x="44" y="84" width="28" height="8" fill="#1e293b" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded bg-pink-600 text-white text-[10px] font-bold uppercase">
                      DuitNow National QR
                    </span>
                    <p className="text-xs font-bold text-slate-900">
                      BENDAHARI UiTM PUNCAK PERDANA (DOBI)
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Scan via MAE, CIMB OCTO, Touch &apos;n Go, or any DuitNow banking app. Instant
                      auto-verification enabled.
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod === 'FPX Online Banking' && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 space-y-2">
                  <label className="block text-xs font-bold text-blue-950">
                    Choose FPX Participating Malaysian Bank:
                  </label>
                  <select
                    value={fpxBank}
                    onChange={(e) => setFpxBank(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-blue-300 bg-white text-xs font-bold text-slate-800"
                  >
                    <option value="Maybank2u">Maybank2u (Malayan Banking Berhad)</option>
                    <option value="CIMB Clicks">CIMB Clicks / OCTO</option>
                    <option value="Bank Islam">Bank Islam Internet Banking</option>
                    <option value="RHB Now">RHB Now</option>
                    <option value="Public Bank">PBeBank (Public Bank)</option>
                    <option value="AmOnline">AmOnline (AmBank)</option>
                  </select>
                </div>
              )}

              {paymentMethod === 'eWallet' && (
                <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4 space-y-2">
                  <label className="block text-xs font-bold text-sky-950">
                    Choose Malaysian eWallet Provider:
                  </label>
                  <div className="flex gap-2">
                    {["Touch 'n Go eWallet", 'GrabPay Malaysia'].map((ew) => (
                      <button
                        key={ew}
                        type="button"
                        onClick={() => setEwalletProvider(ew)}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold border ${
                          ewalletProvider === ew
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-700 border-sky-200'
                        }`}
                      >
                        {ew}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === 'MyDebit / Credit Card' && (
                <div className="bg-slate-100 border border-slate-300 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-800">MyDebit / Visa / Mastercard</p>
                    <p className="text-[11px] text-slate-500">Saved UiTM Student Debit Card</p>
                  </div>
                  <input
                    type="text"
                    maxLength={4}
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value)}
                    className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold text-center"
                    aria-label="Last 4 digits of card"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#4B0082] hover:bg-purple-800 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5 text-amber-400" />
              <span>Confirm Booking &amp; Pay RM 4.00</span>
            </button>
          </form>
        </section>

        {/* Right 6 Cols: My Bookings Management (Add, Edit, Delete) */}
        <section className="lg:col-span-6 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4B0082]">
                Student CRUD Control
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                My Active Bookings &amp; Queue ({studentBookings.length})
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#4B0082] text-xs font-bold">
              ID: {activeStudentId}
            </span>
          </div>

          {studentBookings.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <WashingMachine className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="font-bold text-slate-700 text-sm">No Active Laundry Bookings</p>
              <p className="text-xs text-slate-500 mt-1">
                Use the checkout form on the left to reserve a Washer or Dryer.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {studentBookings.map((bk) => {
                const stStyle = getStatusBadgeStyle(bk.status);
                return (
                  <div
                    key={bk.booking_id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white transition-all space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="px-3 py-1 rounded-lg bg-[#4B0082] text-white font-mono font-extrabold text-sm">
                          {bk.machine_code}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{bk.scheduled_time}</p>
                          <p className="text-xs text-slate-500">{bk.kolej_block}</p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold border ${stStyle.bg}`}
                      >
                        {bk.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-2 border-t border-slate-200/80">
                      <div className="flex items-center gap-3">
                        <span>
                          Paid: <strong className="text-slate-900">RM {Number(bk.amount_rm).toFixed(2)}</strong>
                        </span>
                        <span>•</span>
                        <span className="font-semibold text-[#4B0082]">{bk.payment_method}</span>
                      </div>

                      {/* Student Edit & Delete/Cancel Buttons */}
                      <div className="flex items-center gap-2">
                        {bk.status === 'Standby Alert' && (
                          <button
                            onClick={() => handleStartMachineFromStandby(bk)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#4B0082] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Start</span>
                          </button>
                        )}
                        <button
                          onClick={() => setEditingBooking({ ...bk })}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleCancelStudentBooking(bk)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Edit Student Booking Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-lg text-slate-900">
                Edit Booking #{editingBooking.booking_id}
              </h3>
              <button
                onClick={() => setEditingBooking(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedBooking} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Change Machine
                </label>
                <select
                  value={editingBooking.machine_id}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, machine_id: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                >
                  {machines
                    .filter((m) => m.status !== 'Maintenance')
                    .map((m) => (
                      <option key={m.machine_id} value={m.machine_id}>
                        {m.machine_code} ({m.machine_type}) — {m.status}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Change Time Slot
                </label>
                <select
                  value={editingBooking.scheduled_time}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, scheduled_time: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="02:00 PM - 02:45 PM">02:00 PM - 02:45 PM</option>
                  <option value="02:30 PM - 03:15 PM">02:30 PM - 03:15 PM</option>
                  <option value="03:30 PM - 04:15 PM">03:30 PM - 04:15 PM</option>
                  <option value="05:00 PM - 05:45 PM">05:00 PM - 05:45 PM</option>
                  <option value="08:30 PM - 09:15 PM">08:30 PM - 09:15 PM</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Change Payment Method
                </label>
                <select
                  value={editingBooking.payment_method}
                  onChange={(e) =>
                    setEditingBooking({ ...editingBooking, payment_method: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="DuitNow QR">DuitNow QR</option>
                  <option value="FPX Online Banking">FPX Online Banking</option>
                  <option value="Touch 'n Go eWallet">Touch &apos;n Go eWallet</option>
                  <option value="GrabPay Malaysia">GrabPay Malaysia</option>
                  <option value="MyDebit / Credit Card">MyDebit / Credit Card</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#4B0082] text-white text-xs font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Instant Digital Receipt Modal */}
      {latestReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border-t-8 border-[#4B0082] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-600 font-extrabold text-sm">
                <Receipt className="w-5 h-5" />
                <span>OFFICIAL UiTM DIGITAL RECEIPT</span>
              </div>
              <button
                onClick={() => setLatestReceipt(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Ref:</span>
                <span className="font-mono font-bold text-slate-900">
                  {latestReceipt.payment.transaction_ref}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student ID:</span>
                <span className="font-mono font-bold">{latestReceipt.booking.student_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Kolej Block:</span>
                <span className="font-semibold">{latestReceipt.booking.kolej_block}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Machine &amp; Slot:</span>
                <span className="font-bold text-[#4B0082]">
                  {latestReceipt.booking.machine_code} • {latestReceipt.booking.scheduled_time}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method:</span>
                <span className="font-bold">{latestReceipt.payment.payment_method}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                <span className="font-bold text-slate-800">Total Paid:</span>
                <span className="font-extrabold text-emerald-600">
                  RM {Number(latestReceipt.payment.amount_rm).toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={() => setLatestReceipt(null)}
              className="w-full py-2.5 rounded-xl bg-[#4B0082] text-white font-bold text-xs cursor-pointer"
            >
              Done &amp; Return to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
