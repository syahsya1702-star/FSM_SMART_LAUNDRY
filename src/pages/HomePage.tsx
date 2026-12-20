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

export default function HomePage({ summaryStats, machines, onNavigate }) {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-br from-[#4B0082] via-purple-900 to-slate-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6 z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold tracking-wide uppercase">
              <MapPin className="w-3.5 h-3.5" />
              UiTM Selangor • Puncak Perdana Campus
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Zero Physical Waiting Hours at{' '}
              <span className="text-amber-400">Kolej Kediaman FSM Puncak Perdana.</span>
            </h1>

            <p className="text-base sm:text-lg text-purple-100 max-w-2xl leading-relaxed">
              Eliminate crowded laundry room queues at Kolej Jasmine &amp; Kolej Casuarina. Monitor
              all 6 Smart Washers and 6 Smart Dryers in real time, join the virtual queue from your
              hostel room, and walk down only when your Standby Alert chimes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => onNavigate('student')}
                className="px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#4B0082] font-extrabold text-sm sm:text-base shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>Open Student Portal &amp; Queue</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onNavigate('admin')}
                className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm sm:text-base transition-all cursor-pointer"
              >
                Admin Analytics &amp; Control
              </button>
            </div>
          </div>

          {/* Photographic Hero Banner */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-400/40 bg-slate-800">
              <SafeLaundryImage
                src={IMAGES.heroLaundromat}
                alt="Modern Laundromat Facility at FSM Puncak Perdana"
                type="washer"
                className="w-full h-72 sm:h-80 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex flex-col justify-end p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      Live Telemetry Active
                    </p>
                    <p className="text-white font-bold text-base">
                      Pusat Dobi Siswa • Aras Bawah
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold shadow">
                    Open 24 Hours
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Availability & Pricing Summary Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 6 Smart Washers */}
          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Smart Front-Load Washers
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-emerald-600">
                  {summaryStats.availWashers}
                </span>
                <span className="text-sm font-semibold text-slate-500">
                  / {summaryStats.totalWashers} Available Now
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2">
                Units <span className="font-semibold">W01 – W07</span> • 45-min heavy duty cycle
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-purple-100 text-[#4B0082] flex items-center justify-center">
              <WashingMachine className="w-8 h-8" />
            </div>
          </div>

          {/* Card 2: 6 Smart Dryers */}
          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Commercial High-Heat Dryers
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-emerald-600">
                  {summaryStats.availDryers}
                </span>
                <span className="text-sm font-semibold text-slate-500">
                  / {summaryStats.totalDryers} Available Now
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-2">
                Units <span className="font-semibold">D01 – D06</span> • 40-min moisture sensor dry
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Wind className="w-8 h-8" />
            </div>
          </div>

          {/* Card 3: Student Flat Rate Pricing */}
          <div className="bg-gradient-to-br from-[#4B0082] to-purple-900 text-white rounded-2xl p-6 shadow-md flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                UiTM Subsidized Student Rate
              </p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-2xl sm:text-3xl font-extrabold text-white">RM 4.00</span>
                <span className="text-xs font-medium text-purple-200">Wash or Dry</span>
              </div>
              <p className="text-xs text-purple-200 mt-2">
                Supports DuitNow QR, FPX, Touch &apos;n Go &amp; Card
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-amber-400 text-[#4B0082] flex items-center justify-center font-extrabold text-lg shadow">
              RM4
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Virtual Queuing & Standby Alert Guide */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#4B0082] bg-purple-100 px-3 py-1 rounded-full">
            How It Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            3 Steps to Zero Physical Waiting
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Designed specifically for busy FSM Information Science students staying at Kolej
            Kediaman Puncak Perdana.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Check Live Machine Telemetry',
              desc: 'View real-time countdowns for all 6 Washers (W01–W07) and 6 Dryers (D01–D06) directly from your room before carrying your laundry basket down.',
              icon: <Clock className="w-6 h-6 text-[#4B0082]" />
            },
            {
              step: '02',
              title: 'Book Slot & Pay Cashless',
              desc: 'Reserve an available unit or join the virtual queue using DuitNow QR, FPX Online Banking, or Touch n Go eWallet with instant digital receipt.',
              icon: <QrCode className="w-6 h-6 text-[#4B0082]" />
            },
            {
              step: '03',
              title: 'Walk Down on Standby Alert',
              desc: 'Receive an automated Standby Alert 5 minutes before your machine frees up, walk down with zero wait, and tap "I\'m Here • Start Machine Now".',
              icon: <Bell className="w-6 h-6 text-[#4B0082]" />
            }
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-3xl font-black text-amber-400/80">{item.step}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Facility Photography Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Kolej Kediaman Smart Laundry Facility Gallery
            </h2>
            <p className="text-sm text-slate-600">
              IoT-enabled commercial front-load washers &amp; high-efficiency dryers at Puncak Perdana
            </p>
          </div>
          <button
            onClick={() => onNavigate('student')}
            className="text-sm font-bold text-[#4B0082] hover:text-purple-700 flex items-center gap-1 cursor-pointer"
          >
            <span>Inspect All 12 Machines</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              img: IMAGES.washerFront,
              title: 'Front-Load Smart Washers (W01–W07)',
              tag: '10kg Industrial Drum',
              type: 'washer'
            },
            {
              img: IMAGES.dryerCommercial,
              title: 'Commercial Turbo Dryers (D01–D06)',
              tag: 'Auto-Sensor Heat Control',
              type: 'dryer'
            },
            {
              img: IMAGES.laundryRow,
              title: 'Spacious Folding & Basket Zone',
              tag: 'Zero Congestion Layout',
              type: 'washer'
            },
            {
              img: IMAGES.cleanFolded,
              title: 'Sanitized & Fresh Laundry Guarantee',
              tag: 'Automated Drum Hygiene',
              type: 'dryer'
            }
          ].map((card, idx) => (
            <div
              key={idx}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all"
            >
              <div className="h-48 overflow-hidden bg-slate-100">
                <SafeLaundryImage
                  src={card.img}
                  alt={card.title}
                  type={card.type}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                  {card.tag}
                </span>
                <h3 className="font-bold text-slate-900 text-sm mt-1">{card.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
