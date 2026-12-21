<?php
/**
 * PRESENTATION LAYER – personalised dashboard statistics (admin and regular user)
 */

Flight::route('GET /dashboard', function () {
    Flight::json(Flight::dashboard_service()->get_for_user(Flight::get('user')));
});
