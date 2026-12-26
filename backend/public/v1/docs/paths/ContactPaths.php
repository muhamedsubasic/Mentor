<?php
use OpenApi\Attributes as OA;

class ContactPaths
{
    #[OA\Post(
        path: '/contact',
        tags: ['contact'],
        summary: 'Send a message from the contact page (public)',
        description: 'The message is written to the backend log; it is not stored in the database.',
        security: [],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name', 'email', 'subject', 'message'],
                properties: [
                    new OA\Property(property: 'name', type: 'string', minLength: 2, maxLength: 100, example: 'Lana Kovač'),
                    new OA\Property(property: 'email', type: 'string', format: 'email', maxLength: 100, example: 'lana@example.com'),
                    new OA\Property(property: 'subject', type: 'string', minLength: 2, maxLength: 150, example: 'Question about a course'),
                    new OA\Property(property: 'message', type: 'string', minLength: 10, maxLength: 2000, example: 'When does the next course start?')
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Message received', content: new OA\JsonContent(ref: '#/components/schemas/Message')),
            new OA\Response(response: 400, description: 'Missing or invalid field', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function sendMessage() {}
}
