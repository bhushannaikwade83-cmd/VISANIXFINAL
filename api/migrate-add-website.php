<?php
require_once __DIR__ . '/config.php';

$db = Database::getInstance()->getConnection();

// Check if website column exists
$result = $db->query("SHOW COLUMNS FROM contact_info LIKE 'website'");

if ($result && $result->num_rows == 0) {
    // Column doesn't exist, add it
    $query = "ALTER TABLE contact_info ADD COLUMN website VARCHAR(255) AFTER alt_email";

    if ($db->query($query)) {
        echo json_encode(['success' => true, 'message' => 'Website column added successfully']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Failed to add website column: ' . $db->error]);
    }
} else {
    echo json_encode(['success' => true, 'message' => 'Website column already exists']);
}
?>
