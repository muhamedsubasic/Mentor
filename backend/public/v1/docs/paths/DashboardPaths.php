<?php
use OpenApi\Attributes as OA;

class DashboardPaths
{
    #[OA\Get(
        path: '/dashboard',
        tags: ['dashboard'],
        summary: 'Personalised statistics: platform numbers for admins, own courses/spending/reviews for users',
        responses: [
            new OA\Response(response: 200, description: 'Statistics (the fields depend on the role)', content: new OA\JsonContent(type: 'object')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error'))
        ]
    )]
    public function getDashboard() {}
}
