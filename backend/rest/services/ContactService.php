<?php
require_once __DIR__ . '/../../utils/Validator.php';
require_once __DIR__ . '/../../utils/Logger.php';

/**
 * Messages from the contact page.
 *
 * No DAO: messages are not stored in the database, they are written to logs/info.log.
 */
class ContactService
{
    public function send($data)
    {
        Validator::required($data, ['name', 'email', 'subject', 'message']);

        $message = [];
        foreach (['name', 'email', 'subject', 'message'] as $field) {
            $message[$field] = trim((string) $data[$field]);
        }

        Validator::length($message['name'], 'name', 2, 100);
        Validator::length($message['email'], 'email', 1, 100);
        Validator::email($message['email']);
        Validator::length($message['subject'], 'subject', 2, 150);
        Validator::length($message['message'], 'message', 10, 2000);

        // json_encode turns line breaks into \n, so a message can never fake a second log line
        Logger::info('CONTACT ' . json_encode($message, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE));

        return ['message' => 'Your message has been sent. Thank you!'];
    }
}
