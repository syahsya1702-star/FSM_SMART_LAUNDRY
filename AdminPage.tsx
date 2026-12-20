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

export default function AdminDashboardPage({
  machines,
  setMachines,
  users,
  setUsers,
  bookings,
  setBookings,
  payments,
  setPayments,
  playChime,
  showToast
}) {
  const [adminTab, setAdminTab] = useState('machines'); // 'machines' | 'bookings' | 'students_payments'

  // Machine CRUD State
  const [newMachineCode, setNewMachineCode] = useState('');
  const [newMachineType, setNewMachineType] = useState('Washer');
  const [newMachinePrice, setNewMachinePrice] = useState('4.00');
  const [editingMachine, setEditingMachine] = useState(null);

  // Manual Walk-In Booking State
  const [walkInStudentId, setWalkInStudentId] = useState('2024881920');
  const [walkInMachineId, setWalkInMachineId] = useState(1);
  const [walkInSlot, setWalkInSlot] = useState('03:00 PM - 03:45 PM');
  const [walkInPayMethod, setWalkInPayMethod] = useState('DuitNow QR');
  const [editingAdminBooking, setEditingAdminBooking] = useState(null);

  // Student CRUD & Payment Filter State
  const [newStudentId, setNewStudentId] = useState('');
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentBlock, setNewStudentBlock] = useState('Kolej Jasmine (Blok J1)');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [revenueFilter, setRevenueFilter] = useState('Monthly');

  // Dynamic Chart 1 Data: Peak Laundry Hours vs Average Waiting Time
  const waitComparisonChartData = useMemo(() => {
    const activeCount = bookings.filter((b) => b.status !== 'Cancelled').length;
    const scale = Math.max(0.8, activeCount / 4);
    return [
      { hour: '08:00 AM', physicalWaitMins: 35, smartVirtualWaitMins: Math.round(3 * scale) },
      { hour: '11:00 AM', physicalWaitMins: 48, smartVirtualWaitMins: Math.round(4 * scale) },
      { hour: '02:00 PM', physicalWaitMins: 65, smartVirtualWaitMins: Math.round(5 * scale) },
      { hour: '05:00 PM', physicalWaitMins: 92, smartVirtualWaitMins: Math.round(6 * scale) },
      { hour: '08:00 PM', physicalWaitMins: 110, smartVirtualWaitMins: Math.round(7 * scale) },
      { hour: '10:30 PM', physicalWaitMins: 74, smartVirtualWaitMins: Math.round(4 * scale) }
    ];
  }, [bookings]);

 // Dynamic Chart 2 Data: Revenue by Payment Method
const revenueByMethodData = useMemo(() => {

  const now = new Date();

  const filteredPayments = payments.filter((p) => {

    if (p.payment_status !== 'Paid' || !p.paid_at) {
      return false;
    }

    // Parse database date format
    const paidDate = new Date(p.paid_at.replace(' ', 'T'));

    if (isNaN(paidDate.getTime())) return false;

    if (revenueFilter === 'Daily') {
      return paidDate.toDateString() === now.toDateString();
    }

    if (revenueFilter === 'Weekly') {
      const startOfWeek = new Date(now);
      startOfWeek.setHours(0, 0, 0, 0);
      startOfWeek.setDate(now.getDate() - now.getDay());

      return paidDate >= startOfWeek && paidDate <= now;
    }

    if (revenueFilter === 'Monthly') {
      return (
        paidDate.getMonth() === now.getMonth() &&
        paidDate.getFullYear() === now.getFullYear()
      );
    }

    if (revenueFilter === 'Yearly') {
      return paidDate.getFullYear() === now.getFullYear();
    }

    return true;
  });

  const methods = [
    'DuitNow QR',
    'FPX Online Banking',
    "Touch 'n Go eWallet",
    'MyDebit / Credit Card'
  ];

  return methods.map((m) => {

    const sum = filteredPayments
      .filter((p) =>
        p.payment_method?.includes(m.split(' ')[0])
      )
      .reduce(
        (acc, p) => acc + Number(p.amount_rm || 0),
        0
      );

    return {
      method: m.replace(' Online Banking', '').replace(' / Credit Card', ''),
      revenueRM: Number(sum.toFixed(2))
    };
  });

}, [payments, revenueFilter]);

  // Dynamic Utilization Rate (Washers vs Dryers)
  const utilizationPieData = useMemo(() => {
    const activeWashers = machines.filter(
      (m) => m.machine_type === 'Washer' && m.status !== 'Available' && m.status !== 'Maintenance'
    ).length;
    const activeDryers = machines.filter(
      (m) => m.machine_type === 'Dryer' && m.status !== 'Available' && m.status !== 'Maintenance'
    ).length;
    const idleUnits = machines.filter((m) => m.status === 'Available').length;
    return [
      { name: 'Active Washers', value: Math.max(1, activeWashers), color: '#4B0082' },
      { name: 'Active Dryers', value: Math.max(1, activeDryers), color: '#F59E0B' },
      { name: 'Available Units', value: Math.max(1, idleUnits), color: '#10B981' }
    ];
  }, [machines]);

  const totalPaidRevenue = useMemo(
    () =>
      payments
        .filter((p) => p.payment_status === 'Paid')
        .reduce((acc, p) => acc + Number(p.amount_rm || 0), 0),
    [payments]
  );

  // Machine CRUD Handlers
 
const handleAddMachine = async (e) => {
  e.preventDefault();

  const code = newMachineCode.trim().toUpperCase();

  if (!code) {
  showToast('Invalid Machine Code', 'Please enter a machine code.');
  return;
}

if (!newMachinePrice || Number(newMachinePrice) < 0) {
  showToast('Invalid Price', 'Price must be zero or above.');
  return;
}

if (!Number.isFinite(Number(newMachinePrice))) {
  showToast('Invalid Price', 'Please enter a valid price.');
  return;
}

  const newItem = {
    machine_code: code,
    machine_type: newMachineType,
    status: 'Available',
    remaining_minutes: 0,
    price_rm: parseFloat(newMachinePrice) || 4.0,
    image_url: newMachineType === 'Washer'
      ? IMAGES.washerFront
      : IMAGES.dryerCommercial
  };

  try {
    const response = await fetch('http://127.0.0.1:8000/api/machines', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(newItem),
    });

    const data = await response.json();

    if (!response.ok) {
      showToast('Add Machine Failed', data.message || 'Unable to add machine.');
      return;
    }

    setMachines((prev) => [
      ...prev,
      {
        ...newItem,
        machine_id: data.machine_id,
      },
    ]);

    setNewMachineCode('');

    showToast(
      'Machine Created',
      `Added ${code} (${newMachineType}) to telemetry grid.`
    );

  } catch (error) {
    console.error('Add machine error:', error);
    showToast('Connection Error', 'Unable to connect to server.');
  }
};

 

const handleSaveMachineEdit = async (e) => {
  e.preventDefault();
  if (!editingMachine) return;
  if (!editingMachine.machine_code.trim()) {
  showToast('Invalid Machine Code', 'Machine code cannot be empty.');
  return;
}

if (!editingMachine.machine_type) {
  showToast('Invalid Machine Type', 'Please select a machine type.');
  return;
}

if (!editingMachine.status) {
  showToast('Invalid Status', 'Please select a machine status.');
  return;
}

if (
  !Number.isFinite(Number(editingMachine.price_rm)) ||
  Number(editingMachine.price_rm) < 0
) {
  showToast('Invalid Price', 'Price must be a valid number and zero or above.');
  return;
}

if (
  !Number.isInteger(Number(editingMachine.remaining_minutes)) ||
  Number(editingMachine.remaining_minutes) < 0
) {
  showToast('Invalid Minutes', 'Remaining minutes must be a whole number and zero or above.');
  return;
}

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/machines/${editingMachine.machine_id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          machine_code: editingMachine.machine_code,
          machine_type: editingMachine.machine_type,
          status: editingMachine.status,
          remaining_minutes: editingMachine.remaining_minutes,
          price_rm: editingMachine.price_rm,
          image_url: editingMachine.image_url,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      showToast('Update Failed', data.message || 'Unable to update machine.');
      return;
    }

    setMachines((prev) =>
      prev.map((m) =>
        m.machine_id === editingMachine.machine_id
          ? editingMachine
          : m
      )
    );

    showToast(
      'Machine Updated',
      `${editingMachine.machine_code} settings saved.`
    );

    setEditingMachine(null);

  } catch (error) {
    console.error('Machine update error:', error);
    showToast('Connection Error', 'Unable to connect to server.');
  }
};



 const handleDeleteMachine = async (machine) => {
  const confirmDelete = window.confirm(
    `Are you sure you want to delete machine ${machine.machine_code}?`
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/api/machines/${machine.machine_id}`,
      {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      showToast('Delete Failed', data.message || 'Unable to delete machine.');
      return;
    }

    setMachines((prev) =>
      prev.filter((m) => m.machine_id !== machine.machine_id)
    );

    showToast(
      'Machine Deleted',
      `Removed ${machine.machine_code} from system.`
    );

  } catch (error) {
    console.error('Delete machine error:', error);
    showToast('Connection Error', 'Unable to connect to server.');
  }
};

  // Bookings & Queue Admin Handlers
  const handleAddWalkInBooking = (e) => {
    e.preventDefault();
    const student = users.find((u) => u.student_id === walkInStudentId) || users[0];
    const machine = machines.find((m) => m.machine_id === Number(walkInMachineId)) || machines[0];
    const nextBId = Math.max(100, ...bookings.map((b) => b.booking_id)) + 1;
    const nextPId = Math.max(5000, ...payments.map((p) => p.payment_id)) + 1;

    const newBk = {
      booking_id: nextBId,
      user_id: student.user_id,
      student_id: student.student_id,
      student_name: student.full_name,
      kolej_block: student.kolej_block,
      machine_id: machine.machine_id,
      machine_code: machine.machine_code,
      queue_position: 1,
      scheduled_time: walkInSlot,
      estimated_wait_mins: 4,
      status: 'Queued',
      standby_notified: false,
      payment_method: walkInPayMethod,
      amount_rm: machine.price_rm,
      created_at: '2026-12-14 13:50'
    };

    const newPay = {
      payment_id: nextPId,
      booking_id: nextBId,
      user_id: student.user_id,
      student_id: student.student_id,
      student_name: student.full_name,
      amount_rm: machine.price_rm,
      payment_method: walkInPayMethod,
      payment_status: 'Paid',
      transaction_ref: `ADM-UITM-${Math.floor(100000 + Math.random() * 900000)}`,
      paid_at: '2026-12-14 13:50'
    };

    setBookings((prev) => [newBk, ...prev]);
    setPayments((prev) => [newPay, ...prev]);
    setMachines((prev) =>
      prev.map((m) =>
        m.machine_id === machine.machine_id && m.status === 'Available'
          ? { ...m, status: 'In Queue', remaining_minutes: 5 }
          : m
      )
    );
    showToast('Walk-In Booking Added', `Created booking #${nextBId} for ${student.full_name}`);
  };

  const handleTriggerStandbyAlert = (booking) => {
    playChime();
    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === booking.booking_id
          ? { ...b, status: 'Standby Alert', standby_notified: true, estimated_wait_mins: 2 }
          : b
      )
    );
    setMachines((prev) =>
      prev.map((m) =>
        m.machine_id === booking.machine_id
          ? { ...m, status: 'Standby Alert', remaining_minutes: 2 }
          : m
      )
    );
    showToast(
      `Standby Alert Sent to ${booking.student_name}`,
      `Student notified that ${booking.machine_code} is ready!`
    );
  };

  const handleDeleteBooking = (booking) => {
    setBookings((prev) => prev.filter((b) => b.booking_id !== booking.booking_id));
    setMachines((prev) =>
      prev.map((m) =>
        m.machine_id === booking.machine_id
          ? { ...m, status: 'Available', remaining_minutes: 0 }
          : m
      )
    );
    showToast('Booking Record Deleted', `Removed booking #${booking.booking_id}.`);
  };

  // Student CRUD Handlers
  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStudentId.trim() || !newStudentName.trim()) return;
    const nextUId = Math.max(0, ...users.map((u) => u.user_id)) + 1;
    setUsers((prev) => [
      ...prev,
      {
        user_id: nextUId,
        student_id: newStudentId.trim(),
        full_name: newStudentName.trim(),
        email: `${newStudentId.trim()}@student.uitm.edu.my`,
        role: 'student',
        kolej_block: newStudentBlock
      }
    ]);
    setNewStudentId('');
    setNewStudentName('');
    showToast('Student Added', `${newStudentName.trim()} registered into Kolej system.`);
  };

  const handleDeleteStudent = (userId) => {
    setUsers((prev) => prev.filter((u) => u.user_id !== userId));
    showToast('Student Account Removed', `Deleted user ID #${userId}.`);
  };

  const handleTogglePaymentStatus = (paymentId) => {
    setPayments((prev) =>
      prev.map((p) =>
        p.payment_id === paymentId
          ? { ...p, payment_status: p.payment_status === 'Paid' ? 'Refunded' : 'Paid' }
          : p
      )
    );
    showToast('Payment Ledger Updated', `Transaction #${paymentId} status toggled.`);
  };

  const filteredPayments = useMemo(() => {
    if (paymentFilter === 'ALL') return payments;
    return payments.filter((p) => p.payment_method.includes(paymentFilter));
  }, [payments, paymentFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-[#4B0082] to-slate-900 text-white rounded-2xl p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#4B0082] text-xs font-extrabold uppercase">
            Kolej Management Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1.5">
            Admin Operations &amp; Smart Telemetry Analytics
          </h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-0.5">
            Real-time CRUD control over all 12 laundry machines, virtual queues, student accounts,
            and Malaysian payment settlements.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
            <p className="text-[11px] text-purple-200">Total Revenue</p>
            <p className="text-lg font-extrabold text-amber-400">
              RM {totalPaidRevenue.toFixed(2)}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15">
            <p className="text-[11px] text-purple-200">Active Machines</p>
            <p className="text-lg font-extrabold text-white">{machines.length} Units</p>
          </div>
          <div className="bg-white/10 backdrop-blur-xs rounded-xl p-3 border border-white/15 col-span-2 sm:col-span-1">
            <p className="text-[11px] text-purple-200">Wait Reduction</p>
            <p className="text-lg font-extrabold text-emerald-400">-92.4%</p>
          </div>
        </div>
      </div>

      {/* ANALYTICS DASHBOARD WITH DYNAMIC RECHARTS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Peak Laundry Hours vs Average Waiting Time */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Peak Hours: Physical Queue vs. Smart App Virtual Queue
              </h2>
              <p className="text-xs text-slate-500">
                Average student waiting time (minutes) across Kolej Kediaman peak periods
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5" /> Zero Physical Wait
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={waitComparisonChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="m" />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="physicalWaitMins"
                  name="Physical Queue Wait (Before)"
                  stroke="#e11d48"
                  fill="#ffe4e6"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="smartVirtualWaitMins"
                  name="FSM Smart App Wait (Now)"
                  stroke="#4B0082"
                  fill="#ddd6fe"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Daily Revenue (RM) by Payment Method & Utilization */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              Revenue (RM) by Malaysian Gateway
            </h2>
            <p className="text-xs text-slate-500 mb-3">
              Updates live when bookings or refunds occur
            </p>
          </div>

          <div className="flex justify-between items-center mb-3">

        <h3 className="font-bold text-slate-700">
        Revenue by Payment Method
        </h3>

        <select
        value={revenueFilter}
        onChange={(e) => setRevenueFilter(e.target.value)}
        className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
        <option value="Daily">Daily</option>
        <option value="Weekly">Weekly</option>
        <option value="Monthly">Monthly</option>
        <option value="Yearly">Yearly</option>
        </select>

        </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByMethodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="method" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} unit="RM" />
                <Tooltip />
                <Bar dataKey="revenueRM" name="Collected (RM)" fill="#4B0082" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Utilization Breakdown Strip */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            {utilizationPieData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                ></span>
                <span className="text-slate-600">{item.name}:</span>
                <strong className="text-slate-900">{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FULL ADMIN CRUD SECTION TABS */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-100 p-2 border-b border-slate-200 flex flex-wrap gap-2">
          <button
            onClick={() => setAdminTab('machines')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              adminTab === 'machines'
                ? 'bg-[#4B0082] text-white shadow'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            <WashingMachine className="w-4 h-4" />
            <span>1. Machines CRUD ({machines.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('bookings')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              adminTab === 'bookings'
                ? 'bg-[#4B0082] text-white shadow'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>2. Bookings &amp; Standby Alerts ({bookings.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('students_payments')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              adminTab === 'students_payments'
                ? 'bg-[#4B0082] text-white shadow'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>3. Students &amp; Payments ({payments.length})</span>
          </button>
        </div>

        {/* TAB 1: MACHINES MANAGEMENT CRUD */}
        {adminTab === 'machines' && (
          <div className="p-6 space-y-6">
            {/* Add New Machine Form */}
            <form
              onSubmit={handleAddMachine}
              className="bg-purple-50/70 border border-purple-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Machine Code
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. W07 or D07"
                  value={newMachineCode}
                  onChange={(e) => setNewMachineCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Machine Type</label>
                <select
                  value={newMachineType}
                  onChange={(e) => setNewMachineType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                >
                  <option value="Washer">Washer (Front-Load)</option>
                  <option value="Dryer">Dryer (Commercial)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cycle Price (RM)
                </label>
                <input
                  type="number"
                  step="0.50"
                  value={newMachinePrice}
                  onChange={(e) => setNewMachinePrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-[#4B0082] hover:bg-purple-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Machine</span>
              </button>
            </form>

            {/* Machines Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-3 px-3">Code</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Timer (Mins)</th>
                    <th className="py-3 px-3">Price</th>
                    <th className="py-3 px-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {machines.map((m) => {
                    const st = getStatusBadgeStyle(m.status);
                    return (
                      <tr key={m.machine_id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-mono font-extrabold text-[#4B0082]">
                          {m.machine_code}
                        </td>
                        <td className="py-3 px-3">{m.machine_type}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${st.bg}`}>
                            {m.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono">{m.remaining_minutes} mins</td>
                        <td className="py-3 px-3 font-semibold">RM {Number(m.price_rm).toFixed(2)}</td>
                        <td className="py-3 px-3 text-right space-x-2">
                          <button
                            onClick={() =>
                              setMachines((prev) =>
                                prev.map((item) =>
                                  item.machine_id === m.machine_id
                                    ? { ...item, status: 'Available', remaining_minutes: 0 }
                                    : item
                                )
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                          >
                            Reset Free
                          </button>
                          <button
                            onClick={() => setEditingMachine({ ...m })}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMachine(m)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: ALL BOOKINGS & QUEUE MANAGEMENT */}
        {adminTab === 'bookings' && (
          <div className="p-6 space-y-6">
            {/* Manual Walk-In Booking Creator */}
            <form
              onSubmit={handleAddWalkInBooking}
              className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Student Matric ID
                </label>
                <select
                  value={walkInStudentId}
                  onChange={(e) => setWalkInStudentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                >
                  {users.map((u) => (
                    <option key={u.student_id} value={u.student_id}>
                      {u.student_id} - {u.full_name.split(' ')[0]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Machine</label>
                <select
                  value={walkInMachineId}
                  onChange={(e) => setWalkInMachineId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                >
                  {machines.map((m) => (
                    <option key={m.machine_id} value={m.machine_id}>
                      {m.machine_code} ({m.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot</label>
                <input
                  type="text"
                  value={walkInSlot}
                  onChange={(e) => setWalkInSlot(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment</label>
                <select
                  value={walkInPayMethod}
                  onChange={(e) => setWalkInPayMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                >
                  <option value="DuitNow QR">DuitNow QR</option>
                  <option value="FPX Online Banking">FPX Online Banking</option>
                  <option value="Touch 'n Go eWallet">Touch &apos;n Go eWallet</option>
                  <option value="MyDebit / Credit Card">MyDebit / Credit Card</option>
                </select>
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-[#4B0082] hover:bg-purple-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Walk-In Booking</span>
              </button>
            </form>

            {/* All Bookings Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-3 px-3">ID</th>
                    <th className="py-3 px-3">Student</th>
                    <th className="py-3 px-3">Machine</th>
                    <th className="py-3 px-3">Time Slot</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Queue &amp; Standby Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {bookings.map((bk) => {
                    const st = getStatusBadgeStyle(bk.status);
                    return (
                      <tr key={bk.booking_id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-mono font-bold">#{bk.booking_id}</td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-900">{bk.student_name}</p>
                          <p className="text-xs text-slate-500 font-mono">{bk.student_id}</p>
                        </td>
                        <td className="py-3 px-3 font-mono font-extrabold text-[#4B0082]">
                          {bk.machine_code}
                        </td>
                        <td className="py-3 px-3 text-xs">{bk.scheduled_time}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${st.bg}`}>
                            {bk.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right space-x-2">
                          <button
                            onClick={() => handleTriggerStandbyAlert(bk)}
                            className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#4B0082] text-xs font-extrabold cursor-pointer"
                          >
                            Alert Standby
                          </button>
                          <button
                            onClick={() => setEditingAdminBooking({ ...bk })}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteBooking(bk)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: STUDENTS & PAYMENTS MANAGEMENT */}
        {adminTab === 'students_payments' && (
          <div className="p-6 space-y-8">
            {/* Student Accounts CRUD */}
            <div className="space-y-4">
              <h3 className="font-extrabold text-base text-slate-900">
                Registered Kolej Student Accounts
              </h3>

              <form
                onSubmit={handleAddStudent}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Student ID</label>
                  <input
                    type="text"
                    required
                    placeholder="2025123456"
                    value={newStudentId}
                    onChange={(e) => setNewStudentId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Student Full Name"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kolej Block</label>
                  <select
                    value={newStudentBlock}
                    onChange={(e) => setNewStudentBlock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                  >
                    <option value="Kolej Jasmine (Blok J1)">Kolej Jasmine (Blok J1)</option>
                    <option value="Kolej Jasmine (Blok J2)">Kolej Jasmine (Blok J2)</option>
                    <option value="Kolej Casuarina (Blok C1)">Kolej Casuarina (Blok C1)</option>
                    <option value="Kolej Casuarina (Blok C2)">Kolej Casuarina (Blok C2)</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-[#4B0082] text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Student</span>
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {users.map((u) => (
                  <div
                    key={u.user_id}
                    className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-900">{u.full_name}</p>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono font-semibold text-[#4B0082]">
                          {u.student_id}
                        </span>{' '}
                        • {u.kolej_block}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteStudent(u.user_id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete Student"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Malaysian Payments Ledger & Filter */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-extrabold text-base text-slate-900">
                  Malaysian Gateway Payment Transactions
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  {['ALL', 'DuitNow QR', 'FPX', 'Touch', 'Card'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setPaymentFilter(f)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        paymentFilter === f
                          ? 'bg-[#4B0082] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {f === 'Touch' ? "Touch 'n Go" : f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                      <th className="py-3 px-3">Ref Code</th>
                      <th className="py-3 px-3">Student</th>
                      <th className="py-3 px-3">Gateway Method</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredPayments.map((p) => (
                      <tr key={p.payment_id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-mono text-xs font-bold">
                          {p.transaction_ref}
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold">{p.student_name}</td>
                        <td className="py-3 px-3 text-xs font-bold text-[#4B0082]">
                          {p.payment_method}
                        </td>
                        <td className="py-3 px-3 font-bold">RM {Number(p.amount_rm).toFixed(2)}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              p.payment_status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {p.payment_status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleTogglePaymentStatus(p.payment_id)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                          >
                            {p.payment_status === 'Paid' ? 'Issue Refund' : 'Mark Paid'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Edit Machine Modal */}
      {editingMachine && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-lg">
              Edit Machine {editingMachine.machine_code}
            </h3>
            <form onSubmit={handleSaveMachineEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Status</label>
                <select
                  value={editingMachine.status}
                  onChange={(e) =>
                    setEditingMachine({ ...editingMachine, status: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="Available">Available</option>
                  <option value="Standby Alert">Standby Alert</option>
                  <option value="In Queue">In Queue</option>
                  <option value="In Use">In Use</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Remaining Minutes</label>
                <input
                  type="number"
                  min="0"
                  max="90"
                  value={editingMachine.remaining_minutes}
                  onChange={(e) =>
                    setEditingMachine({
                      ...editingMachine,
                      remaining_minutes: Number(e.target.value)
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Price (RM)</label>
                <input
                  type="number"
                  step="0.50"
                  value={editingMachine.price_rm}
                  onChange={(e) =>
                    setEditingMachine({ ...editingMachine, price_rm: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMachine(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#4B0082] text-white text-xs font-bold"
                >
                  Save Machine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Admin Booking Modal */}
      {editingAdminBooking && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-lg">
              Edit Booking #{editingAdminBooking.booking_id}
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setBookings((prev) =>
                  prev.map((b) =>
                    b.booking_id === editingAdminBooking.booking_id ? editingAdminBooking : b
                  )
                );
                setEditingAdminBooking(null);
                showToast('Booking Updated', 'Admin changes saved to queue.');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold mb-1">Booking Status</label>
                <select
                  value={editingAdminBooking.status}
                  onChange={(e) =>
                    setEditingAdminBooking({ ...editingAdminBooking, status: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="Queued">Queued</option>
                  <option value="Standby Alert">Standby Alert</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Queue Position</label>
                <input
                  type="number"
                  min="0"
                  value={editingAdminBooking.queue_position}
                  onChange={(e) =>
                    setEditingAdminBooking({
                      ...editingAdminBooking,
                      queue_position: Number(e.target.value)
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAdminBooking(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#4B0082] text-white text-xs font-bold"
                >
                  Update Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
