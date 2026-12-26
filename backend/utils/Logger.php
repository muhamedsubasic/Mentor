<?php
/**
 * Writes one line per event into backend/logs/info.log or backend/logs/error.log
 *
 *   [2026-12-20 14:05:12] INFO GET /courses 200 user=2 role=student 35ms
 *   [2026-12-20 14:05:13] ERROR POST /purchases 500 user=2 role=student PDOException: ... (PurchaseDao.php:42)
 *
 * On a server the folder can be changed with the environment variable LOG_DIR
 * (a container loses its own files when it restarts).
 *
 * Never log passwords or tokens – only WHO did WHAT (user id, URL, status).
 */
class Logger
{
    const INFO_FILE = 'info.log';
    const ERROR_FILE = 'error.log';

    public static function info($message)
    {
        self::write(self::INFO_FILE, 'INFO', $message);
    }

    public static function error($message)
    {
        self::write(self::ERROR_FILE, 'ERROR', $message);
    }

    private static function write($file_name, $level, $message)
    {
        $file = (getenv('LOG_DIR') ?: __DIR__ . '/../logs') . '/' . $file_name;
        // "@" – a full disk or a missing permission must never crash the request itself
        if (!is_dir(dirname($file))) {
            @mkdir(dirname($file), 0775, true);
        }
        $line = sprintf("[%s] %s %s%s", date('Y-m-d H:i:s'), $level, $message, PHP_EOL);
        // LOCK_EX: two requests at the same time cannot mix their lines
        @file_put_contents($file, $line, FILE_APPEND | LOCK_EX);
    }
}
