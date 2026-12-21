<?php
require_once __DIR__ . '/../dao/CourseDao.php';
require_once __DIR__ . '/../dao/CategoryDao.php';
require_once __DIR__ . '/../dao/TrainerDao.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../dao/PurchaseDao.php';
require_once __DIR__ . '/../dao/ReviewDao.php';
require_once __DIR__ . '/../../utils/Roles.php';

/**
 * Numbers for the dashboard. It does not own a table – it combines several DAOs.
 * Personalised: platform statistics for admins, "my learning" for regular users.
 */
class DashboardService
{
    private $course_dao;
    private $category_dao;
    private $trainer_dao;
    private $user_dao;
    private $purchase_dao;
    private $review_dao;

    public function __construct($course_dao = null, $category_dao = null, $trainer_dao = null, $user_dao = null, $purchase_dao = null, $review_dao = null)
    {
        $this->course_dao = $course_dao ?? new CourseDao();
        $this->category_dao = $category_dao ?? new CategoryDao();
        $this->trainer_dao = $trainer_dao ?? new TrainerDao();
        $this->user_dao = $user_dao ?? new UserDao();
        $this->purchase_dao = $purchase_dao ?? new PurchaseDao();
        $this->review_dao = $review_dao ?? new ReviewDao();
    }

    public function get_for_user($user)
    {
        return $user['role'] === Roles::ADMIN ? $this->get_admin_stats() : $this->get_user_stats($user['id']);
    }

    public function get_user_stats($user_id)
    {
        $purchases = $this->purchase_dao->get_by_user($user_id);
        return [
            'role' => Roles::STUDENT,
            'courses_owned' => count($purchases),
            'total_spent' => $this->purchase_dao->get_total_by_user($user_id),
            'reviews' => $this->review_dao->count_by_user($user_id),
            'courses_available' => $this->course_dao->count_all(),
            'recent_purchases' => array_slice($purchases, 0, 5)
        ];
    }

    public function get_admin_stats()
    {
        return [
            'role' => Roles::ADMIN,
            'users' => $this->user_dao->count_by_role(Roles::STUDENT),
            'admins' => $this->user_dao->count_by_role(Roles::ADMIN),
            'courses' => $this->course_dao->count_all(),
            'categories' => $this->category_dao->count_all(),
            'trainers' => $this->trainer_dao->count_all(),
            'purchases' => $this->purchase_dao->count_all(),
            'reviews' => $this->review_dao->count_all(),
            'revenue' => $this->purchase_dao->get_total_revenue(),
            'recent_purchases' => array_slice($this->purchase_dao->get_all(), 0, 5)
        ];
    }
}
