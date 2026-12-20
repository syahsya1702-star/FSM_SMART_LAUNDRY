import React, { useState } from 'react';
import { WashingMachine, Wind } from 'lucide-react';

export const IMAGES = {
  heroLaundromat:
    'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&w=1400&q=80',
  washerFront:
    'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80',
  dryerCommercial:
    'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80',
  laundryRow:
    'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?auto=format&fit=crop&w=900&q=80',
  cleanFolded:
    'https://images.unsplash.com/photo-1521656693074-0ef32e80a5d5?auto=format&fit=crop&w=900&q=80'
};


// Initial 12 Machines (6 Washers W01-W06 & 6 Dryers D01-D06)
export const INITIAL_MACHINES = [
  {
    machine_id: 1,
    machine_code: 'W01',
    machine_type: 'Washer',
    status: 'Available',
    remaining_minutes: 0,
    price_rm: 4.0,
    image_url: IMAGES.washerFront
  },
  {
    machine_id: 2,
    machine_code: 'W02',
    machine_type: 'Washer',
    status: 'Standby Alert',
    remaining_minutes: 3,
    price_rm: 4.0,
    image_url: IMAGES.washerFront
  },
  {
    machine_id: 3,
    machine_code: 'W03',
    machine_type: 'Washer',
    status: 'In Use',
    remaining_minutes: 24,
    price_rm: 4.0,
    image_url: IMAGES.washerFront
  },
  {
    machine_id: 4,
    machine_code: 'W04',
    machine_type: 'Washer',
    status: 'Available',
    remaining_minutes: 0,
    price_rm: 4.0,
    image_url: IMAGES.washerFront
  },
  {
    machine_id: 5,
    machine_code: 'W05',
    machine_type: 'Washer',
    status: 'In Queue',
    remaining_minutes: 14,
    price_rm: 4.0,
    image_url: IMAGES.washerFront
  },
  {
    machine_id: 6,
    machine_code: 'W06',
    machine_type: 'Washer',
    status: 'Maintenance',
    remaining_minutes: 0,
    price_rm: 4.0,
    image_url: IMAGES.washerFront
  },
  {
    machine_id: 7,
    machine_code: 'D01',
    machine_type: 'Dryer',
    status: 'Available',
    remaining_minutes: 0,
    price_rm: 4.0,
    image_url: IMAGES.dryerCommercial
  },
  {
    machine_id: 8,
    machine_code: 'D02',
    machine_type: 'Dryer',
    status: 'In Use',
    remaining_minutes: 19,
    price_rm: 4.0,
    image_url: IMAGES.dryerCommercial
  },
  {
    machine_id: 9,
    machine_code: 'D03',
    machine_type: 'Dryer',
    status: 'Available',
    remaining_minutes: 0,
    price_rm: 4.0,
    image_url: IMAGES.dryerCommercial
  },
  {
    machine_id: 10,
    machine_code: 'D04',
    machine_type: 'Dryer',
    status: 'Standby Alert',
    remaining_minutes: 2,
    price_rm: 4.0,
    image_url: IMAGES.dryerCommercial
  },
  {
    machine_id: 11,
    machine_code: 'D05',
    machine_type: 'Dryer',
    status: 'In Queue',
    remaining_minutes: 11,
    price_rm: 4.0,
    image_url: IMAGES.dryerCommercial
  },
  {
    machine_id: 12,
    machine_code: 'D06',
    machine_type: 'Dryer',
    status: 'Available',
    remaining_minutes: 0,
    price_rm: 4.0,
    image_url: IMAGES.dryerCommercial
  }
];

export const INITIAL_USERS = [
  {
    user_id: 1,
    student_id: '2024881920',
    full_name: 'Nurul Aina Binti Zulkifli',
    email: '2024881920@student.uitm.edu.my',
    role: 'student',
    kolej_block: 'Kolej Jasmine (Blok J2)'
  },
  {
    user_id: 2,
    student_id: '2024612304',
    full_name: 'Muhammad Danial Bin Hakim',
    email: '2024612304@student.uitm.edu.my',
    role: 'student',
    kolej_block: 'Kolej Casuarina (Blok C1)'
  },
  {
    user_id: 3,
    student_id: '2023449012',
    full_name: 'Siti Hajar Binti Roslan',
    email: '2023449012@student.uitm.edu.my',
    role: 'student',
    kolej_block: 'Kolej Jasmine (Blok J1)'
  },
  {
    user_id: 4,
    student_id: '2024991045',
    full_name: 'Ahmad Syafiq Bin Mazlan',
    email: '2024991045@student.uitm.edu.my',
    role: 'student',
    kolej_block: 'Kolej Casuarina (Blok C3)'
  }
];

export const INITIAL_BOOKINGS = [
  {
    booking_id: 101,
    user_id: 1,
    student_id: '2024881920',
    student_name: 'Nurul Aina Binti Zulkifli',
    kolej_block: 'Kolej Jasmine (Blok J2)',
    machine_id: 2,
    machine_code: 'W02',
    queue_position: 1,
    scheduled_time: '02:00 PM - 02:45 PM',
    estimated_wait_mins: 3,
    status: 'Standby Alert',
    standby_notified: true,
    payment_method: 'DuitNow QR',
    amount_rm: 4.0,
    created_at: '2026-12-14 13:20'
  },
  {
    booking_id: 102,
    user_id: 1,
    student_id: '2024881920',
    student_name: 'Nurul Aina Binti Zulkifli',
    kolej_block: 'Kolej Jasmine (Blok J2)',
    machine_id: 11,
    machine_code: 'D05',
    queue_position: 2,
    scheduled_time: '03:00 PM - 03:45 PM',
    estimated_wait_mins: 11,
    status: 'Queued',
    standby_notified: false,
    payment_method: "Touch 'n Go eWallet",
    amount_rm: 4.0,
    created_at: '2026-12-14 13:25'
  },
  {
    booking_id: 103,
    user_id: 2,
    student_id: '2024612304',
    student_name: 'Muhammad Danial Bin Hakim',
    kolej_block: 'Kolej Casuarina (Blok C1)',
    machine_id: 3,
    machine_code: 'W03',
    queue_position: 0,
    scheduled_time: '01:30 PM - 02:15 PM',
    estimated_wait_mins: 0,
    status: 'Active',
    standby_notified: true,
    payment_method: 'FPX Online Banking',
    bank_name: 'Maybank2u',
    amount_rm: 4.0,
    created_at: '2026-12-14 13:15'
  },
  {
    booking_id: 104,
    user_id: 3,
    student_id: '2023449012',
    student_name: 'Siti Hajar Binti Roslan',
    kolej_block: 'Kolej Jasmine (Blok J1)',
    machine_id: 10,
    machine_code: 'D04',
    queue_position: 1,
    scheduled_time: '02:00 PM - 02:45 PM',
    estimated_wait_mins: 2,
    status: 'Standby Alert',
    standby_notified: true,
    payment_method: 'MyDebit / Credit Card',
    amount_rm: 4.0,
    created_at: '2026-12-14 13:18'
  }
];

export const INITIAL_PAYMENTS = [
  {
    payment_id: 5001,
    booking_id: 101,
    user_id: 1,
    student_id: '2024881920',
    student_name: 'Nurul Aina Binti Zulkifli',
    amount_rm: 4.0,
    payment_method: 'DuitNow QR',
    payment_status: 'Paid',
    transaction_ref: 'DNQ-UITM-882910',
    paid_at: '2026-12-14 13:20'
  },
  {
    payment_id: 5002,
    booking_id: 102,
    user_id: 1,
    student_id: '2024881920',
    student_name: 'Nurul Aina Binti Zulkifli',
    amount_rm: 4.0,
    payment_method: "Touch 'n Go eWallet",
    payment_status: 'Paid',
    transaction_ref: 'TNG-UITM-440192',
    paid_at: '2026-12-14 13:25'
  },
  {
    payment_id: 5003,
    booking_id: 103,
    user_id: 2,
    student_id: '2024612304',
    student_name: 'Muhammad Danial Bin Hakim',
    amount_rm: 4.0,
    payment_method: 'FPX Online Banking',
    payment_status: 'Paid',
    transaction_ref: 'FPX-MB2U-771203',
    paid_at: '2026-12-14 13:15'
  },
  {
    payment_id: 5004,
    booking_id: 104,
    user_id: 3,
    student_id: '2023449012',
    student_name: 'Siti Hajar Binti Roslan',
    amount_rm: 4.0,
    payment_method: 'MyDebit / Credit Card',
    payment_status: 'Paid',
    transaction_ref: 'CRD-VISA-902311',
    paid_at: '2026-12-14 13:18'
  },
  {
    payment_id: 5005,
    booking_id: 98,
    user_id: 4,
    student_id: '2024991045',
    student_name: 'Ahmad Syafiq Bin Mazlan',
    amount_rm: 8.0,
    payment_method: 'DuitNow QR',
    payment_status: 'Paid',
    transaction_ref: 'DNQ-UITM-663218',
    paid_at: '2026-12-14 11:40'
  }
];

// Helper for status badge colors matching requirements:
// Available = Emerald Green, Standby Alert = Purple/Blue, In Queue = Amber, In Use/Maintenance = Rose Red
export function getStatusBadgeStyle(status) {
  switch (status) {
    case 'Available':
      return {
        bg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        dot: 'bg-emerald-500',
        cardBorder: 'border-emerald-200 hover:border-emerald-400'
      };
    case 'Standby Alert':
      return {
        bg: 'bg-purple-100 text-purple-900 border-purple-400 animate-pulse',
        dot: 'bg-purple-600',
        cardBorder: 'border-purple-400 ring-2 ring-purple-200'
      };
    case 'In Queue':
    case 'Queued':
      return {
        bg: 'bg-amber-100 text-amber-900 border-amber-300',
        dot: 'bg-amber-500',
        cardBorder: 'border-amber-200 hover:border-amber-400'
      };
    case 'In Use':
    case 'Active':
    case 'Maintenance':
    case 'Cancelled':
    default:
      return {
        bg: 'bg-rose-100 text-rose-800 border-rose-300',
        dot: 'bg-rose-500',
        cardBorder: 'border-rose-200 hover:border-rose-400'
      };
  }
}
