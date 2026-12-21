<?php

Flight::route('GET /purchases', function () {
    $user_id = Flight::request()->query['user_id'] ?? null;
    Flight::json(Flight::purchase_service()->get_for_user(Flight::get('user'), $user_id));
});

Flight::route('GET /purchases/revenue', function () {
    Flight::json(['total' => Flight::purchase_service()->get_total_revenue()]);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /purchases/user/@user_id:[0-9]+', function ($user_id) {
    Flight::json(Flight::purchase_service()->get_by_user($user_id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('GET /purchases/@id:[0-9]+', function ($id) {
    Flight::json(Flight::purchase_service()->get_by_id_for($id, Flight::get('user')));
});

Flight::route('POST /purchases', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::purchase_service()->add($data, Flight::get('user')), 201);
});

Flight::route('PUT /purchases/@id:[0-9]+', function ($id) {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::purchase_service()->update($data, $id));
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

Flight::route('DELETE /purchases/@id:[0-9]+', function ($id) {
    Flight::purchase_service()->delete($id);
    Flight::json(['message' => 'Purchase refunded.']);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));
