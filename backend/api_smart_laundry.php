<?php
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
?>
