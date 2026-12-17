<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// =========================================================================
// НАСТРОЙКИ БОТА MAX И ПОЧТЫ (ЗАПОЛНИТЕ ОДИН РАЗ)
// =========================================================================
$MAX_BOT_TOKEN = 'ВСТАВЬТЕ_СЮДА_ТОКЕН_БОТА_MAX'; // Токен вашего бота из MAX для бизнеса
$MAIL_FROM     = 'noreply@wolf-studio.ru';        // Почта отправителя на вашем домене
// =========================================================================

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!$data || empty($data['phone'])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Нет данных']);
    exit;
}

$apartment = htmlspecialchars(trim($data['apartment'] ?? '3D-тур'), ENT_QUOTES, 'UTF-8');
$name      = htmlspecialchars(trim($data['name'] ?? 'Не указано'), ENT_QUOTES, 'UTF-8');
$phone     = htmlspecialchars(trim($data['phone'] ?? ''), ENT_QUOTES, 'UTF-8');
$promoCode = htmlspecialchars(trim($data['promoCode'] ?? ''), ENT_QUOTES, 'UTF-8');
$prize     = htmlspecialchars(trim($data['prize'] ?? ''), ENT_QUOTES, 'UTF-8');
$pageUrl   = htmlspecialchars(trim($data['pageUrl'] ?? ''), ENT_QUOTES, 'UTF-8');
$rec       = $data['recipients'] ?? [];

$msgText = "🔥 НОВЫЙ ГОРЯЧИЙ КЛИЕНТ ИЗ 3D-ТУРА!\n\n"
         . "🏢 Объект: {$apartment}\n"
         . "👤 Имя: {$name}\n"
         . "📞 Телефон: {$phone}\n"
         . "🎁 Выпавший приз: {$prize}\n"
         . "🎟 Код фиксации: {$promoCode}\n"
         . "🔗 Страница: {$pageUrl}";

// Функция отправки в мессенджер MAX
function sendToMax($token, $chatId, $text) {
    $chatId = trim((string)$chatId);
    if (!$token || $token === 'ВСТАВЬТЕ_СЮДА_ТОКЕН_БОТА_MAX' || $chatId === '') return;

    $url = 'https://max.ru' . urlencode($token) . '&chat_id=' . urlencode($chatId);
    $payload = json_encode(['text' => $text], JSON_UNESCAPED_UNICODE);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 8);
    curl_exec($ch);
    curl_close($ch);
}

// Функция отправки на E-mail
function sendToEmail($to, $from, $subject, $text) {
    $to = trim((string)$to);
    if ($to === '' || !filter_var($to, FILTER_VALIDATE_EMAIL)) return;

    $headers  = "From: Wolf Studio 3D <{$from}>\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $text, $headers);
}

// Рассылаем по всем заполненным полям (пустые автоматически пропускаются)
sendToMax($MAX_BOT_TOKEN, $rec['maxMe'] ?? '', $msgText);
sendToMax($MAX_BOT_TOKEN, $rec['maxClient'] ?? '', $msgText);

$subj = "Заявка из 3D-тура ({$apartment}) — код {$promoCode}";
sendToEmail($rec['emailMe'] ?? '', $MAIL_FROM, $subj, $msgText);
sendToEmail($rec['emailClient'] ?? '', $MAIL_FROM, $subj, $msgText);

echo json_encode(['ok' => true]);
