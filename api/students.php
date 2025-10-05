<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../db/config.php';

$method = $_SERVER['REQUEST_METHOD'];

function getJsonInput() {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

switch ($method) {
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare('SELECT * FROM students WHERE id = ?');
            $stmt->execute([$_GET['id']]);
            $student = $stmt->fetch();
            if (!$student) { http_response_code(404); echo json_encode(['error' => 'Not found']); break; }
            echo json_encode($student);
            break;
        }
        $stmt = $pdo->query('SELECT * FROM students ORDER BY id DESC');
        echo json_encode($stmt->fetchAll());
        break;

    case 'POST':
        $input = getJsonInput();
        $required = ['first_name','last_name','email'];
        foreach ($required as $key) {
            if (empty($input[$key])) { http_response_code(422); echo json_encode(['error' => "$key is required"]); return; }
        }
        $stmt = $pdo->prepare('INSERT INTO students (first_name, last_name, email, phone, dob) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([
            $input['first_name'], $input['last_name'], $input['email'], $input['phone'] ?? null, $input['dob'] ?? null
        ]);
        $id = $pdo->lastInsertId();
        http_response_code(201);
        echo json_encode(['id' => (int)$id]);
        break;

    case 'PUT':
        $id = $_GET['id'] ?? null;
        if (!$id) { http_response_code(400); echo json_encode(['error' => 'id is required']); break; }
        $input = getJsonInput();
        $fields = ['first_name','last_name','email','phone','dob'];
        $setParts = [];
        $values = [];
        foreach ($fields as $f) {
            if (array_key_exists($f, $input)) {
                $setParts[] = "$f = ?";
                $values[] = $input[$f];
            }
        }
        if (empty($setParts)) { http_response_code(400); echo json_encode(['error' => 'No fields to update']); break; }
        $values[] = $id;
        $sql = 'UPDATE students SET ' . implode(', ', $setParts) . ' WHERE id = ?';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($values);
        echo json_encode(['updated' => true]);
        break;

    case 'DELETE':
        $id = $_GET['id'] ?? null;
        if (!$id) { http_response_code(400); echo json_encode(['error' => 'id is required']); break; }
        $stmt = $pdo->prepare('DELETE FROM students WHERE id = ?');
        $stmt->execute([$id]);
        echo json_encode(['deleted' => true]);
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}
