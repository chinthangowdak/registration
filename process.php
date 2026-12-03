<?php
// Server-side validation for the Kabaddi Men's League registration.
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

function clean($v) { return trim(strip_tags((string)$v)); }

$positions = ['Raider', 'Left Corner', 'Right Corner', 'Left Cover', 'Right Cover', 'Centre / All-rounder'];
$nameRe = "/^[A-Za-z][A-Za-z .'-]{1,39}$/";

$event       = clean($_POST['event'] ?? '');
$contactName = clean($_POST['contactName'] ?? '');
$email       = clean($_POST['email'] ?? '');
$phone       = clean($_POST['phone'] ?? '');
$club        = clean($_POST['club'] ?? '');
$city        = clean($_POST['city'] ?? '');
$teamName    = clean($_POST['teamName'] ?? '');
$rules       = ($_POST['rules'] ?? '') === 'yes';

$errors = [];
if ($event !== "Men's League")                                          $errors['event'] = 'Invalid category.';
if (!preg_match("/^[A-Za-z][A-Za-z .'-]{1,59}$/", $contactName))        $errors['contactName'] = 'Enter a valid name.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL))                         $errors['email'] = 'Enter a valid email.';
if (!preg_match('/^[6-9][0-9]{9}$/', $phone))                           $errors['phone'] = 'Enter a valid 10-digit number.';
if (mb_strlen($city) < 2)                                               $errors['city'] = 'Enter your city.';
if (mb_strlen($club) > 40)                                              $errors['club'] = 'Max 40 characters.';
if (mb_strlen($teamName) < 2 || mb_strlen($teamName) > 30)              $errors['teamName'] = 'Team name must be 2-30 characters.';
if (!$rules)                                                            $errors['rules'] = 'You must agree to the rules.';

$roles = ['Captain', 'Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6', 'Player 7', 'Sub 1', 'Sub 2', 'Sub 3'];
$players = [];
$seen = [];
$in = isset($_POST['players']) && is_array($_POST['players']) ? $_POST['players'] : [];
for ($i = 0; $i < 10; $i++) {
    $name   = clean($in[$i]['name'] ?? '');
    $pos    = clean($in[$i]['pos'] ?? '');
    $jersey = clean($in[$i]['jersey'] ?? '');
    if ($i >= 7 && $name === '' && $pos === '' && $jersey === '') continue; // optional substitutes
    if (!preg_match($nameRe, $name))                    $errors["players[$i][name]"]   = 'Valid name required.';
    if (!in_array($pos, $positions, true))              $errors["players[$i][pos]"]    = 'Select a position.';
    if (!preg_match('/^([1-9]|[1-9][0-9])$/', $jersey)) $errors["players[$i][jersey]"] = 'Jersey 1-99.';
    elseif (isset($seen[$jersey]))                      $errors["players[$i][jersey]"] = 'Duplicate number.';
    $seen[$jersey] = true;
    $players[] = ['role' => $roles[$i], 'name' => $name, 'pos' => $pos, 'jersey' => $jersey];
}
$kit    = clean($_POST['kit'] ?? '');
$weight = clean($_POST['weight'] ?? '');
if (!in_array($kit, ['Red', 'Blue', 'Yellow', 'Green', 'Orange', 'Black', 'White'], true)) $errors['kit'] = 'Select a jersey colour.';
if (!in_array($weight, ['Open', 'Up to 85 kg', 'Up to 75 kg', 'Up to 65 kg'], true)) $weight = 'Open';

if ($errors) {
    http_response_code(422);
    echo json_encode(['success' => false, 'errors' => $errors, 'message' => 'Please correct the highlighted fields.']);
    exit;
}

date_default_timezone_set('Asia/Kolkata');
$data = [
    'event' => $event, 'contactName' => $contactName, 'email' => $email, 'phone' => $phone,
    'club' => $club, 'city' => $city, 'teamName' => $teamName, 'players' => $players,
    'kit' => $kit, 'weight' => $weight,
    'refNo' => 'MEN-' . date('ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 6)),
    'submittedAt' => date('d M Y, h:i A'),
];
echo json_encode(['success' => true, 'data' => $data]);
