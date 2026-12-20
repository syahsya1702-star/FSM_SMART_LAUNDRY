// Complete SQL Script for phpMyAdmin (4 Normalized Relational Tables)
export const SQL_SCHEMA_SCRIPT = `-- ============================================================================
-- FSM PUNCAK PERDANA SMART LAUNDRY MANAGEMENT SYSTEM (UiTM SELANGOR)
-- Database: fsm_smart_laundry | Engine: InnoDB | Charset: utf8mb4
-- Compatible with phpMyAdmin / MySQL 8.0+ / MariaDB 10.4+
-- ============================================================================

CREATE DATABASE IF NOT EXISTS fsm_smart_laundry
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fsm_smart_laundry;

-- Drop tables in reverse dependency order if re-importing
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings_queue;
DROP TABLE IF EXISTS machines;
DROP TABLE IF EXISTS users;

-- ----------------------------------------------------------------------------
-- 1. TABLE: users (Students & Kolej Kediaman Admin Staff)
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
    kolej_block VARCHAR(80) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. TABLE: machines (6 Smart Washers W01-W06 & 6 Smart Dryers D01-D06)
-- ----------------------------------------------------------------------------
CREATE TABLE machines (
    machine_id INT AUTO_INCREMENT PRIMARY KEY,
    machine_code VARCHAR(10) NOT NULL UNIQUE,
    machine_type ENUM('Washer', 'Dryer') NOT NULL,
    status ENUM('Available', 'Standby Alert', 'In Queue', 'In Use', 'Maintenance') NOT NULL DEFAULT 'Available',
    remaining_minutes INT NOT NULL DEFAULT 0,
    price_rm DECIMAL(6,2) NOT NULL DEFAULT 4.00,
    image_url VARCHAR(500) NOT NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. TABLE: bookings_queue (Virtual Queue & Standby Alert Orchestration)
-- ----------------------------------------------------------------------------
CREATE TABLE bookings_queue (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    machine_id INT NOT NULL,
    queue_position INT NOT NULL DEFAULT 1,
    scheduled_time VARCHAR(50) NOT NULL,
    estimated_wait_mins INT NOT NULL DEFAULT 0,
    status ENUM('Queued', 'Standby Alert', 'Active', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Queued',
    standby_notified TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_bookings_machine FOREIGN KEY (machine_id)
        REFERENCES machines(machine_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. TABLE: payments (Malaysian Payment Gateway Ledger: DuitNow, FPX, eWallet)
-- ----------------------------------------------------------------------------
CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    user_id INT NOT NULL,
    amount_rm DECIMAL(6,2) NOT NULL DEFAULT 4.00,
    payment_method ENUM('DuitNow QR', 'FPX Online Banking', 'Touch n Go eWallet', 'MyDebit / Credit Card') NOT NULL,
    payment_status ENUM('Pending', 'Paid', 'Refunded') NOT NULL DEFAULT 'Paid',
    transaction_ref VARCHAR(64) NOT NULL UNIQUE,
    paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id)
        REFERENCES bookings_queue(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_payments_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================================
-- SEED DATA: 4 Sample Users + All 12 Machines (W01-W06 & D01-D06)
-- ============================================================================
INSERT INTO users (student_id, full_name, email, password_hash, role, kolej_block) VALUES
('2024881920', 'Nurul Aina Binti Zulkifli', '2024881920@student.uitm.edu.my', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'Kolej Jasmine (Blok J2)'),
('2024612304', 'Muhammad Danial Bin Hakim', '2024612304@student.uitm.edu.my', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'Kolej Casuarina (Blok C1)'),
('2023449012', 'Siti Hajar Binti Roslan', '2023449012@student.uitm.edu.my', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'Kolej Jasmine (Blok J1)'),
('STAFF001', 'En. Razak Bin Osman (Admin Kolej)', 'razak.fsm@uitm.edu.my', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'Pejabat Pengurusan Kolej');

INSERT INTO machines (machine_code, machine_type, status, remaining_minutes, price_rm, image_url) VALUES
('W01', 'Washer', 'Available', 0, 4.00, 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80'),
('W02', 'Washer', 'Standby Alert', 3, 4.00, 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80'),
('W03', 'Washer', 'In Use', 24, 4.00, 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80'),
('W04', 'Washer', 'Available', 0, 4.00, 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80'),
('W05', 'Washer', 'In Queue', 14, 4.00, 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80'),
('W06', 'Washer', 'Maintenance', 0, 4.00, 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80'),
('D01', 'Dryer', 'Available', 0, 4.00, 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80'),
('D02', 'Dryer', 'In Use', 19, 4.00, 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80'),
('D03', 'Dryer', 'Available', 0, 4.00, 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80'),
('D04', 'Dryer', 'Standby Alert', 2, 4.00, 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80'),
('D05', 'Dryer', 'In Queue', 11, 4.00, 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80'),
('D06', 'Dryer', 'Available', 0, 4.00, 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=800&q=80');

INSERT INTO bookings_queue (user_id, machine_id, queue_position, scheduled_time, estimated_wait_mins, status, standby_notified) VALUES
(1, 2, 1, '02:00 PM - 02:45 PM', 3, 'Standby Alert', 1),
(1, 11, 2, '03:00 PM - 03:45 PM', 11, 'Queued', 0),
(2, 3, 0, '01:30 PM - 02:15 PM', 0, 'Active', 1),
(3, 10, 1, '02:00 PM - 02:45 PM', 2, 'Standby Alert', 1);

INSERT INTO payments (booking_id, user_id, amount_rm, payment_method, payment_status, transaction_ref) VALUES
(1, 1, 4.00, 'DuitNow QR', 'Paid', 'DNQ-UITM-882910'),
(2, 1, 4.00, 'Touch n Go eWallet', 'Paid', 'TNG-UITM-440192'),
(3, 2, 4.00, 'FPX Online Banking', 'Paid', 'FPX-MB2U-771203'),
(4, 3, 4.00, 'MyDebit / Credit Card', 'Paid', 'CRD-VISA-902311');
`;

export const PHP_BACKEND_SCRIPT = `<?php
// ============================================================================
// api_smart_laundry.php - PHP 8.2 PDO Backend for FSM Puncak Perdana Laundry
// ============================================================================
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

$host = "127.0.0.1";
$db   = "fsm_smart_laundry";
$user = "root";
$pass = "";
$dsn  = "mysql:host=$host;dbname=$db;charset=utf8mb4";

try {
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed: " . $e->getMessage()]);
    exit;
}

$action = $_GET['action'] ?? 'list_machines';
$input  = json_decode(file_get_contents("php://input"), true) ?? [];

switch ($action) {
    case 'list_machines':
        $stmt = $pdo->query("SELECT * FROM machines ORDER BY machine_type DESC, machine_code ASC");
        echo json_encode(["status" => "success", "data" => $stmt->fetchAll()]);
        break;

    case 'create_booking':
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare("
                INSERT INTO bookings_queue (user_id, machine_id, queue_position, scheduled_time, estimated_wait_mins, status)
                VALUES (:uid, :mid, :qpos, :stime, :wait, 'Queued')
            ");
            $stmt->execute([
                ':uid'   => $input['user_id'],
                ':mid'   => $input['machine_id'],
                ':qpos'  => $input['queue_position'] ?? 1,
                ':stime' => $input['scheduled_time'],
                ':wait'  => $input['estimated_wait_mins'] ?? 5,
            ]);
            $bookingId = $pdo->lastInsertId();

            $payStmt = $pdo->prepare("
                INSERT INTO payments (booking_id, user_id, amount_rm, payment_method, payment_status, transaction_ref)
                VALUES (:bid, :uid, :amt, :method, 'Paid', :ref)
            ");
            $payStmt->execute([
                ':bid'    => $bookingId,
                ':uid'    => $input['user_id'],
                ':amt'    => $input['amount_rm'] ?? 4.00,
                ':method' => $input['payment_method'],
                ':ref'    => 'UITM-' . strtoupper(bin2hex(random_bytes(4))),
            ]);

            $pdo->prepare("UPDATE machines SET status = 'In Queue' WHERE machine_id = ? AND status = 'Available'")
                ->execute([$input['machine_id']]);

            $pdo->commit();
            echo json_encode(["status" => "success", "booking_id" => $bookingId]);
        } catch (Exception $ex) {
            $pdo->rollBack();
            http_response_code(400);
            echo json_encode(["error" => $ex->getMessage()]);
        }
        break;

    case 'trigger_standby_alert':
        $stmt = $pdo->prepare("UPDATE bookings_queue SET status = 'Standby Alert', standby_notified = 1 WHERE booking_id = ?");
        $stmt->execute([$input['booking_id']]);
        echo json_encode(["status" => "success", "message" => "Student standby alert dispatched"]);
        break;

    default:
        echo json_encode(["status" => "ready", "service" => "FSM Puncak Perdana Smart Laundry API"]);
}
?>`;
