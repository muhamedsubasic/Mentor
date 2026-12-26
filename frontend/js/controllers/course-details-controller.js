/*
 * Course details – one course (id from sessionStorage, set by Utils.openCourse()).
 *  - everybody: course data + reviews
 *  - users: buy the course, write/edit/delete their OWN review (only after buying)
 *  - admins: edit/delete any review (moderation)
 *  - logged in: convert the price with the external currency API
 */
const CourseDetailsController = {
    course: null,
    reviews: [],
    owned: false,

    init: function () {
        const id = sessionStorage.getItem(Constants.COURSE_KEY);
        if (!id) {
            window.location.hash = "#courses";
            return;
        }
        $("#course-converted, #course-rate").text("");
        CourseDetailsController.resetReviewForm();
        CourseDetailsController.load(id);

        $("#buy-course-button").off("click").on("click", CourseDetailsController.buy);
        Validation.attach("#course-convert-form", Validation.RULES.currency, CourseDetailsController.convert);
        Validation.attach("#detail-review-form", Validation.RULES.review, CourseDetailsController.saveReview);
        $("#detail-review-cancel-button").off("click").on("click", function () {
            CourseDetailsController.resetReviewForm();
            CourseDetailsController.renderReviewForm();
        });
        $("#course-reviews").off("click")
            .on("click", ".btn-edit-review", function () { CourseDetailsController.editReview($(this).data("id")); })
            .on("click", ".btn-delete-review", function () { CourseDetailsController.deleteReview($(this).data("id")); });
    },

    load: function (id) {
        CourseService.getById(id, function (course) {
            CourseDetailsController.course = course;
            CourseDetailsController.renderCourse(course);
            CourseDetailsController.loadOwnership();
            CourseDetailsController.loadReviews();
        }, function (message) {
            Utils.toast(message, "danger");           // "Course not found."
            window.location.hash = "#courses";
        });
    },

    /** Did the logged-in user buy this course? (GET /purchases returns only their own purchases) */
    loadOwnership: function () {
        CourseDetailsController.owned = false;
        const user = Auth.getUser();
        if (!user || user.role !== Constants.STUDENT_ROLE) {
            CourseDetailsController.renderBuy();
            return;
        }
        PurchaseService.getAll(function (purchases) {
            CourseDetailsController.owned = purchases.some(p => p.course_id === CourseDetailsController.course.id);
            CourseDetailsController.renderBuy();
            CourseDetailsController.renderReviewForm();
        });
    },

    loadReviews: function () {
        ReviewService.getByCourse(CourseDetailsController.course.id, function (reviews) {
            CourseDetailsController.reviews = reviews;
            CourseDetailsController.renderReviews(reviews);
            CourseDetailsController.renderReviewForm();
        });
    },

    renderCourse: function (course) {
        $("#course-title").text(course.name);
        $("#course-subtitle").text(course.category_name + " · taught by " + course.trainer_name);
        $("#detail-name").text(course.name);
        $("#detail-category").text(course.category_name);
        $("#detail-trainer").text(course.trainer_name);
        $("#detail-price").text(Utils.money(course.price));
    },

    renderBuy: function () {
        $("#buy-course-button").toggleClass("d-none", CourseDetailsController.owned);
        $("#course-owned").toggleClass("d-none", !CourseDetailsController.owned);
    },

    renderReviews: function (reviews) {
        if (reviews.length === 0) {
            $("#course-rating").html('<span class="text-muted">No reviews yet.</span>');
            $("#course-reviews").html('<p class="text-muted">Be the first to review this course.</p>');
            return;
        }
        const average = reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length;
        $("#course-rating").html(Utils.stars(average) + ' <span class="text-muted">' + average.toFixed(1) + " · " + reviews.length + " review(s)</span>");

        const user = Auth.getUser();
        $("#course-reviews").html(reviews.map(review => {
            const mine = user && review.user_id === user.id;
            const canEdit = mine || (user && user.role === Constants.ADMIN_ROLE);
            return `
                <div class="card border-0 shadow-sm p-3 mb-3">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <strong>${Utils.escape(review.user_name)}</strong> ${mine ? '<span class="badge text-bg-primary">You</span>' : ""}
                            <div>${Utils.stars(review.rating)}</div>
                        </div>
                        <small class="text-muted">${Utils.formatDate(review.created_at)}</small>
                    </div>
                    <p class="mb-0 mt-2">${Utils.escape(review.comment || "")}</p>
                    ${canEdit ? `
                    <div class="mt-2 text-end">
                        <button class="btn btn-sm btn-outline-primary btn-edit-review" data-id="${Utils.escape(review.id)}"><i class="bi bi-pencil"></i> Edit</button>
                        <button class="btn btn-sm btn-outline-danger btn-delete-review" data-id="${Utils.escape(review.id)}"><i class="bi bi-trash"></i> Delete</button>
                    </div>` : ""}
                </div>`;
        }).join(""));
    },

    /** The form is shown to a user who bought the course and has not reviewed it yet (or is editing). */
    renderReviewForm: function () {
        const user = Auth.getUser();
        const editing = $("#detail-review-form [name=id]").val() !== "";
        const reviewed = user && CourseDetailsController.reviews.some(r => r.user_id === user.id);
        let hint = "";

        if (!user) hint = "Log in and buy this course to write a review.";
        else if (user.role === Constants.STUDENT_ROLE && !CourseDetailsController.owned) hint = "Buy this course to write a review.";

        const showForm = editing || (user && user.role === Constants.STUDENT_ROLE && CourseDetailsController.owned && !reviewed);
        $("#detail-review-form").toggleClass("d-none", !showForm);
        $("#detail-review-hint").text(hint).toggleClass("d-none", showForm || hint === "");
    },

    resetReviewForm: function () {
        Validation.reset("#detail-review-form");
        $("#detail-review-form-title").text("Write a review");
        $("#detail-review-cancel-button").addClass("d-none");
    },

    buy: function () {
        // only course_id is sent: user_id comes from the token, the amount from the course price (server side)
        Utils.block();
        PurchaseService.create({ course_id: CourseDetailsController.course.id }, function () {
            Utils.unblock();
            Utils.toast("Course purchased. Enjoy learning!");
            CourseDetailsController.loadOwnership();
        }, function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");
        });
    },

    editReview: function (id) {
        const review = CourseDetailsController.reviews.find(r => r.id === id);
        Validation.reset("#detail-review-form");
        Utils.fillForm("#detail-review-form", { id: review.id, rating: review.rating, comment: review.comment });
        $("#detail-review-form-title").text("Edit review");
        $("#detail-review-cancel-button").removeClass("d-none");
        CourseDetailsController.renderReviewForm();
        $("#course-review-comment").trigger("focus");
    },

    saveReview: function (review) {
        const done = function () {
            Utils.unblock();
            Utils.toast("Review saved.");
            CourseDetailsController.resetReviewForm();
            CourseDetailsController.loadReviews();
        };
        const failed = function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");
        };

        Utils.block();
        if (review.id) {
            ReviewService.update(review.id, review, done, failed);
        } else {
            review.course_id = CourseDetailsController.course.id;      // user_id is taken from the token
            ReviewService.create(review, done, failed);
        }
    },

    deleteReview: function (id) {
        if (!window.confirm("Delete this review?")) return;
        Utils.block();
        ReviewService.remove(id, function () {
            Utils.unblock();
            Utils.toast("Review deleted.");
            CourseDetailsController.resetReviewForm();
            CourseDetailsController.loadReviews();
        }, function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");
        });
    },

    /** The backend calls ExchangeRate-API – the API key never reaches the browser. */
    convert: function (data) {
        const to = data.to;
        Utils.block();
        $("#course-converted").text("Converting…");
        CurrencyService.convert(CourseDetailsController.course.price, "USD", to, function (result) {
            Utils.unblock();
            $("#course-converted").text(Number(result.result).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + result.to);
            $("#course-rate").text("1 USD = " + result.rate + " " + result.to);
        }, function (message) {
            Utils.unblock();
            $("#course-converted").text("");
            Utils.toast(message, "danger");
        });
    }
};
