<?php
use OpenApi\Attributes as OA;

class AuthPaths
{
    #[OA\Post(
        path: '/auth/register',
        tags: ['auth'],
        summary: 'Create a regular user account (role is always "student") and log in',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['first_name', 'last_name', 'email', 'password'],
                properties: [
                    new OA\Property(property: 'first_name', type: 'string', example: 'Amra'),
                    new OA\Property(property: 'last_name', type: 'string', example: 'Hodžić'),
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'amra@example.com'),
                    new OA\Property(property: 'password', type: 'string', example: 'Student123'),
                    new OA\Property(property: 'password_confirm', type: 'string', example: 'Student123')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Account created, user is logged in', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or email already used', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function register() {}

    #[OA\Post(
        path: '/auth/login',
        tags: ['auth'],
        summary: 'Log in and receive a JWT',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['email', 'password'],
                properties: [
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'admin@mentorcourses.ba'),
                    new OA\Property(property: 'password', type: 'string', example: 'Admin123!')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Logged in', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Email or password missing', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Invalid email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function login() {}

    #[OA\Get(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'The logged-in user\'s own account',
        responses: [
            new OA\Response(response: 200, description: 'The user', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function me() {}

    #[OA\Put(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'Change own name and/or password (not email or role)',
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'first_name', type: 'string', example: 'Lana'),
                    new OA\Property(property: 'last_name', type: 'string', example: 'Kovač'),
                    new OA\Property(property: 'password', type: 'string', example: 'NewPass123'),
                    new OA\Property(property: 'password_confirm', type: 'string', example: 'NewPass123')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Updated user', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 400, description: 'Invalid data', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function updateMe() {}
}
