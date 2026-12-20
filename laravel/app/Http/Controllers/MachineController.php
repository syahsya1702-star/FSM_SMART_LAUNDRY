<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MachineController extends Controller
{
    public function index()
    {
        $machines = DB::table('machines')->get();

        return response()->json([
            'message' => 'Machines retrieved successfully.',
            'machines' => $machines
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'machine_code' => 'required|string|unique:machines,machine_code',
            'machine_type' => 'required|string',
            'status' => 'required|string',
            'remaining_minutes' => 'nullable|integer',
            'price_rm' => 'required|numeric',
            'image_url' => 'nullable|string'
        ]);

        $id = DB::table('machines')->insertGetId([
            'machine_code' => $request->machine_code,
            'machine_type' => $request->machine_type,
            'status' => $request->status,
            'remaining_minutes' => $request->remaining_minutes ?? 0,
            'price_rm' => $request->price_rm,
            'image_url' => $request->image_url
        ], 'machine_id');

        return response()->json([
            'message' => 'Machine created successfully.',
            'machine_id' => $id
        ], 201);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'machine_code' => 'required|string|unique:machines,machine_code,' . $id . ',machine_id',
            'machine_type' => 'required|string',
            'status' => 'required|string',
            'remaining_minutes' => 'nullable|integer|min:0',
            'price_rm' => 'required|numeric|min:0',
            'image_url' => 'nullable|string'
            ]);

        $updated = DB::table('machines')
            ->where('machine_id', $id)
            ->update([
                'status' => $request->status
            ]);

        if (!$updated) {
            return response()->json([
                'message' => 'Machine not found or status unchanged.'
            ], 404);
        }

        return response()->json([
            'message' => 'Machine status updated successfully.'
        ]);
    }
    public function destroy($id)
    {
    $deleted = DB::table('machines')
        ->where('machine_id', $id)
        ->delete();

    if (!$deleted) {
        return response()->json([
            'message' => 'Machine not found.'
        ], 404);
    }

    return response()->json([
        'message' => 'Machine deleted successfully.'
    ]);
    }

    public function update(Request $request, $id)
{
    $request->validate([
        'machine_code' => 'required|string|unique:machines,machine_code,' . $id . ',machine_id',
        'machine_type' => 'required|string',
        'status' => 'required|string',
        'remaining_minutes' => 'nullable|integer',
        'price_rm' => 'required|numeric',
        'image_url' => 'nullable|string'
    ]);

    $updated = DB::table('machines')
        ->where('machine_id', $id)
        ->update([
            'machine_code' => $request->machine_code,
            'machine_type' => $request->machine_type,
            'status' => $request->status,
            'remaining_minutes' => $request->remaining_minutes ?? 0,
            'price_rm' => $request->price_rm,
            'image_url' => $request->image_url
        ]);

    return response()->json([
        'message' => 'Machine updated successfully.'
    ]);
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

            // Update booking status
            DB::table('bookings_queue')
                ->where('booking_id', $id)
                ->update([
                    'status' => 'Cancelled'
                ]);

            // Update payment status
            DB::table('payments')
                ->where('booking_id', $id)
                ->update([
                    'payment_status' => 'Refunded'
                ]);

            // Release machine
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

