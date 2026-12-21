<?php
require_once __DIR__ . '/../utils/exceptions.php';

/**
 * AUTHORIZATION middleware – "are you allowed to do this?"
 *
 * Reusable for any route and any roles:
 *
 *   Flight::route('DELETE /courses/@id', ...)
 *       ->addMiddleware(new AuthMiddleware())
 *       ->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
 *
 * Must run AFTER AuthMiddleware, so Flight::get('user') is already set.
 * Wrong role -> 403 Forbidden (the user IS logged in, but not allowed).
 */
class RoleMiddleware
{
    private $allowed_roles;

    public function __construct($allowed_roles)
    {
        $this->allowed_roles = $allowed_roles;
    }

    public function before($params)
    {
        $user = Flight::has('user') ? Flight::get('user') : null;
        if (!in_array($user['role'] ?? null, $this->allowed_roles, true)) {
            throw new ForbiddenException('You do not have permission to do this.');
        }
    }
}
