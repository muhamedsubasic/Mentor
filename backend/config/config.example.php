<?php
/*
 * Configuration TEMPLATE.
 *
 * 1. Copy this file to config.php (same folder).
 * 2. Put your own values into config.php.
 *
 * config.php is listed in .gitignore and must NEVER be committed,
 * because it contains secrets (database password, JWT secret, API keys).
 * This example file IS committed so everybody knows which settings exist.
 */
class Config
{
    public static function DB_HOST()     { return self::get_env('DB_HOST', '127.0.0.1'); }
    public static function DB_PORT()     { return self::get_env('DB_PORT', 3306); }
    public static function DB_NAME()     { return self::get_env('DB_NAME', 'mentorcourses'); }
    public static function DB_USER()     { return self::get_env('DB_USER', 'root'); }
    public static function DB_PASSWORD() { return self::get_env('DB_PASSWORD', ''); }
    /** CA certificate file for an encrypted connection to a hosted database. Empty = no TLS (local XAMPP). */
    public static function DB_SSL_CA()   { return self::get_env('DB_SSL_CA', ''); }

    /* ---------- Authentication (JWT) ---------- */
    /** Long random string (at least 32 characters). Anybody who knows it can create valid tokens!
     *  Generate one with:  php -r "echo bin2hex(random_bytes(32));" */
    public static function JWT_SECRET()     { return self::get_env('JWT_SECRET', 'change-me-to-a-long-random-string-of-at-least-32-characters'); }
    /** How long a token is valid, in seconds (default: 24 hours). */
    public static function JWT_EXPIRATION() { return self::get_env('JWT_EXPIRATION', 60 * 60 * 24); }

    /**
     * Environment variables (set on the server) win over the default values above.
     */
    public static function get_env($name, $default)
    {
        $value = getenv($name);
        return ($value !== false && trim($value) !== '') ? $value : $default;
    }

    public static function EXCHANGE_API_KEY(): string
    {
        return self::get_env('EXCHANGE_API_KEY', 'your-key-here');
    }

    public static function EXCHANGE_API_BASE(): string
    {
        return 'https://v6.exchangerate-api.com/v6';
    }

}