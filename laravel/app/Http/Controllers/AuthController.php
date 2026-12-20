<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    // STUDENT REGISTRATION
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'student_id' => 'required|string|max:50|unique:users,student_id',
            'full_name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'password' => 'required|string|min:6',
            'kolej_block' => 'required|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Registration failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $userId = DB::table('users')->insertGetId([
            'student_id' => trim($request->student_id),
            'full_name' => trim($request->full_name),
            'email' => $request->email ?: trim($request->student_id) . '@student.uitm.edu.my',
            'password_hash' => Hash::make($request->password),
            'role' => 'student',
            'kolej_block' => $request->kolej_block,
            'created_at' => now(),
        ], 'user_id');

        return response()->json([
            'message' => 'Student account created successfully.',
            'user' => DB::table('users')
                ->where('user_id', $userId)
                ->select('user_id', 'student_id', 'full_name', 'email', 'role', 'kolej_block')
                ->first()
        ], 201);
    }

    // STUDENT LOGIN
    public function studentLogin(Request $request)
    {
        $request->validate([
            'student_id' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = DB::table('users')
            ->where('student_id', trim($request->student_id))
            ->where('role', 'student')
            ->first();

        if (!$user || !Hash::check($request->password, $user->password_hash)) {
            
            return response()->json([
                'message' => 'Invalid Student ID or password.'
            ], 401);
        }

        return response()->json([
            'message' => 'Student login successful.',
            'user' => [
                'user_id' => $user->user_id,
                'student_id' => $user->student_id,
                'full_name' => $user->full_name,
                'email' => $user->email,
                'role' => $user->role,
                'kolej_block' => $user->kolej_block,
            ]
        ]);
    }
}

