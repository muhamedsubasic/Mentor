<?php
/**
 * PRESENTATION LAYER – contact form (public, no login needed)
 */

Flight::route('POST /contact', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::contact_service()->send($data), 201);
});
