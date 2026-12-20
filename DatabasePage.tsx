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

import { SQL_SCHEMA_SCRIPT, PHP_BACKEND_SCRIPT } from '../data/databaseScripts';

export default function DatabaseSchemaPage({ showToast }) {
  const [activeCodeTab, setActiveCodeTab] = useState('sql'); // 'sql' | 'php'
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    const textToCopy = activeCodeTab === 'sql' ? SQL_SCHEMA_SCRIPT : PHP_BACKEND_SCRIPT;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      showToast(
        'Copied to Clipboard!',
        activeCodeTab === 'sql'
          ? 'fsm_smart_laundry.sql ready to paste into phpMyAdmin SQL tab.'
          : 'api_smart_laundry.php PDO script copied.'
      );
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      showToast('Copy Ready', 'Select the code block and press Ctrl+C / Cmd+C.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold uppercase">
            Relational Database Architecture (3NF)
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
            phpMyAdmin MySQL Schema &amp; PHP PDO Backend
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Normalized 4-table relational database (<code className="font-mono text-[#4B0082]">fsm_smart_laundry</code>) with Foreign Keys and sample rows for all 12 Washers &amp; Dryers.
          </p>
        </div>

        <button
          onClick={handleCopyCode}
          className="px-5 py-3 rounded-xl bg-[#4B0082] hover:bg-purple-800 text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-amber-400" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied!' : `Copy ${activeCodeTab === 'sql' ? '.SQL' : '.PHP'} Script`}</span>
        </button>
      </div>

      {/* 4 Normalized Relational Tables Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            table: '1. users',
            pk: 'user_id (PK)',
            cols: 'student_id, full_name, email, password_hash, role, kolej_block, created_at'
          },
          {
            table: '2. machines',
            pk: 'machine_id (PK)',
            cols: 'machine_code (W01–D06), machine_type, status, remaining_minutes, price_rm, image_url'
          },
          {
            table: '3. bookings_queue',
            pk: 'booking_id (PK) • user_id, machine_id (FK)',
            cols: 'queue_position, scheduled_time, estimated_wait_mins, status, standby_notified, created_at'
          },
          {
            table: '4. payments',
            pk: 'payment_id (PK) • booking_id, user_id (FK)',
            cols: 'amount_rm, payment_method, payment_status, transaction_ref, paid_at'
          }
        ].map((t) => (
          <div key={t.table} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <h3 className="font-mono font-extrabold text-sm text-[#4B0082]">{t.table}</h3>
            <p className="text-[11px] font-bold text-amber-700 mt-1">{t.pk}</p>
            <p className="text-xs text-slate-600 mt-2 font-mono leading-relaxed">{t.cols}</p>
          </div>
        ))}
      </div>

      {/* Switchable Code Viewer */}
      <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-xl border border-slate-800">
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveCodeTab('sql')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                activeCodeTab === 'sql'
                  ? 'bg-amber-400 text-[#4B0082]'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>fsm_smart_laundry.sql (phpMyAdmin Import)</span>
            </button>

            <button
              onClick={() => setActiveCodeTab('php')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                activeCodeTab === 'php'
                  ? 'bg-amber-400 text-[#4B0082]'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>api_smart_laundry.php (PHP 8 PDO API)</span>
            </button>
          </div>

          <button
            onClick={handleCopyCode}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'One-Click Copy'}</span>
          </button>
        </div>

        <pre className="p-5 text-xs font-mono text-slate-200 overflow-x-auto max-h-[540px] leading-relaxed">
          <code>{activeCodeTab === 'sql' ? SQL_SCHEMA_SCRIPT : PHP_BACKEND_SCRIPT}</code>
        </pre>
      </div>
    </div>
  );
}
