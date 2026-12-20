<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class BookingPaymentController extends Controller
{
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|integer',
            'machine_id' => 'required|integer',
            'queue_position' => 'required|integer',
            'scheduled_time' => 'required|string|max:50',
            'estimated_wait_mins' => 'required|integer',
            'status' => 'required|in:Queued,Standby Alert,Active,Completed,Cancelled',
            'standby_notified' => 'required|boolean',
            'amount_rm' => 'required|numeric|min:0',
            'payment_method' => 'required|in:DuitNow QR,FPX Online Banking,Touch n Go eWallet,MyDebit / Credit Card',
            'transaction_ref' => 'required|string|max:64',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $result = DB::transaction(function () use ($request) {

                $bookingId = DB::table('bookings_queue')->insertGetId([
                    'user_id' => $request->user_id,
                    'machine_id' => $request->machine_id,
                    'queue_position' => $request->queue_position,
                    'scheduled_time' => $request->scheduled_time,
                    'estimated_wait_mins' => $request->estimated_wait_mins,
                    'status' => $request->status,
                    'standby_notified' => $request->standby_notified,
                ]);

                $paymentId = DB::table('payments')->insertGetId([
                    'booking_id' => $bookingId,
                    'user_id' => $request->user_id,
                    'amount_rm' => $request->amount_rm,
                    'payment_method' => $request->payment_method,
                    'payment_status' => 'Paid',
                    'transaction_ref' => $request->transaction_ref,
                ]);

                return [
                    'booking' => DB::table('bookings_queue')
                        ->where('booking_id', $bookingId)
                        ->first(),
                    'payment' => DB::table('payments')
                        ->where('payment_id', $paymentId)
                        ->first(),
                ];
            });

            return response()->json([
                'message' => 'Booking and payment saved successfully.',
                'data' => $result
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Unable to save booking and payment.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function cancel($id)
    {
        try {
            DB::transaction(function () use ($id) {

                $booking = DB::table('bookings_queue')
                    ->where('booking_id', $id)
                    ->lockForUpdate()
                    ->first();

                if (!$booking) {
                    abort(404, 'Booking not found.');
                }

                if ($booking->status === 'Cancelled') {
                    abort(422, 'Booking is already cancelled.');
                }

                if ($booking->status === 'Completed') {
                    abort(422, 'Completed booking cannot be cancelled.');
                }

                DB::table('bookings_queue')
                    ->where('booking_id', $id)
                    ->update([
                        'status' => 'Cancelled'
                    ]);

                DB::table('payments')
                    ->where('booking_id', $id)
                    ->update([
                        'payment_status' => 'Refunded'
                    ]);

                DB::table('machines')
                    ->where('machine_id', $booking->machine_id)
                    ->update([
                        'status' => 'Available',
                        'remaining_minutes' => 0
                    ]);
            });

            return response()->json([
                'message' => 'Booking cancelled and payment refunded successfully.'
            ]);

        } catch (\Throwable $e) {
            return response()->json([
                'message' => $e->getMessage()
            ], $e instanceof \Symfony\Component\HttpKernel\Exception\HttpException
                ? $e->getStatusCode()
                : 500);
        }
    }
}

