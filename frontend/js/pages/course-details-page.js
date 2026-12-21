/*
 * Course details – one course (id from sessionStorage, set by Utils.openCourse()).
 *  - everybody: course data + reviews
 *  - users: buy the course, write/edit/delete their OWN review (only after buying)
 *  - admins: edit/delete any review (moderation)
 *  - logged in: convert the price with the external currency API
 */
const CourseDetailsPage = {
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
        CourseDetailsPage.resetReviewForm();
        CourseDetailsPage.load(id);

        $("#buy-course-button").off("click").on("click", CourseDetailsPage.buy);
        $("#course-convert-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            CourseDetailsPage.convert($("#course-convert-currency").val());
        });
        $("#detail-review-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            CourseDetailsPage.saveReview(Utils.formData("#detail-review-form"));
        });
        $("#detail-review-cancel-button").off("click").on("click", function () {
            CourseDetailsPage.resetReviewForm();
            CourseDetailsPage.renderReviewForm();
        });
        $("#course-reviews").off("click")
            .on("click", ".btn-edit-review", function () { CourseDetailsPage.editReview($(this).data("id")); })
            .on("click", ".btn-delete-review", function () { CourseDetailsPage.deleteReview($(this).data("id")); });
    },

    load: function (id) {
        RestClient.get("courses/" + id, function (course) {
            CourseDetailsPage.course = course;
            CourseDetailsPage.renderCourse(course);
            CourseDetailsPage.loadOwnership();
            CourseDetailsPage.loadReviews();
        }, function (message) {
            Utils.toast(message, "danger");           // "Course not found."
            window.location.hash = "#courses";
        });
    },

    /** Did the logged-in user buy this course? (GET /purchases returns only their own purchases) */
    loadOwnership: function () {
        CourseDetailsPage.owned = false;
        const user = Auth.getUser();
        if (!user || user.role !== Constants.STUDENT_ROLE) {
            CourseDetailsPage.renderBuy();
            return;
        }
        RestClient.get("purchases", function (purchases) {
            CourseDetailsPage.owned = purchases.some(p => p.course_id === CourseDetailsPage.course.id);
            CourseDetailsPage.renderBuy();
            CourseDetailsPage.renderReviewForm();
        });
    },

    loadReviews: function () {
        RestClient.get("courses/" + CourseDetailsPage.course.id + "/reviews", function (reviews) {
            CourseDetailsPage.reviews = reviews;
            CourseDetailsPage.renderReviews(reviews);
            CourseDetailsPage.renderReviewForm();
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
        $("#buy-course-button").toggleClass("d-none", CourseDetailsPage.owned);
        $("#course-owned").toggleClass("d-none", !CourseDetailsPage.owned);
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
                        <button class="btn btn-sm btn-outline-primary btn-edit-review" data-id="${review.id}"><i class="bi bi-pencil"></i> Edit</button>
                        <button class="btn btn-sm btn-outline-danger btn-delete-review" data-id="${review.id}"><i class="bi bi-trash"></i> Delete</button>
                    </div>` : ""}
                </div>`;
        }).join(""));
    },

    /** The form is shown to a user who bought the course and has not reviewed it yet (or is editing). */
    renderReviewForm: function () {
        const user = Auth.getUser();
        const editing = $("#detail-review-form [name=id]").val() !== "";
        const reviewed = user && CourseDetailsPage.reviews.some(r => r.user_id === user.id);
        let hint = "";

        if (!user) hint = "Log in and buy this course to write a review.";
        else if (user.role === Constants.STUDENT_ROLE && !CourseDetailsPage.owned) hint = "Buy this course to write a review.";

        const showForm = editing || (user && user.role === Constants.STUDENT_ROLE && CourseDetailsPage.owned && !reviewed);
        $("#detail-review-form").toggleClass("d-none", !showForm);
        $("#detail-review-hint").text(hint).toggleClass("d-none", showForm || hint === "");
    },

    resetReviewForm: function () {
        $("#detail-review-form")[0].reset();
        $("#detail-review-form [name=id]").val("");
        $("#detail-review-form-title").text("Write a review");
        $("#detail-review-cancel-button").addClass("d-none");
    },

    buy: function () {
        // only course_id is sent: user_id comes from the token, the amount from the course price (server side)
        RestClient.post("purchases", { course_id: CourseDetailsPage.course.id }, function () {
            Utils.toast("Course purchased. Enjoy learning!");
            CourseDetailsPage.loadOwnership();
        }, function (message) {
            Utils.toast(message, "danger");
        });
    },

    editReview: function (id) {
        const review = CourseDetailsPage.reviews.find(r => r.id === id);
        Utils.fillForm("#detail-review-form", { id: review.id, rating: review.rating, comment: review.comment });
        $("#detail-review-form-title").text("Edit review");
        $("#detail-review-cancel-button").removeClass("d-none");
        CourseDetailsPage.renderReviewForm();
        $("#course-review-comment").trigger("focus");
    },

    saveReview: function (review) {
        const done = function () {
            Utils.toast("Review saved.");
            CourseDetailsPage.resetReviewForm();
            CourseDetailsPage.loadReviews();
        };
        const failed = function (message) { Utils.toast(message, "danger"); };

        if (review.id) {
            RestClient.put("reviews/" + review.id, review, done, failed);
        } else {
            review.course_id = CourseDetailsPage.course.id;      // user_id is taken from the token
            RestClient.post("reviews", review, done, failed);
        }
    },

    deleteReview: function (id) {
        if (!window.confirm("Delete this review?")) return;
        RestClient.delete("reviews/" + id, function () {
            Utils.toast("Review deleted.");
            CourseDetailsPage.resetReviewForm();
            CourseDetailsPage.loadReviews();
        });
    },

    /** The backend calls ExchangeRate-API – the API key never reaches the browser. */
    convert: function (to) {
        const query = $.param({ amount: CourseDetailsPage.course.price, from: "USD", to: to });
        $("#course-converted").text("Converting…");
        RestClient.get("currency/convert?" + query, function (result) {
            $("#course-converted").text(Number(result.result).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " " + result.to);
            $("#course-rate").text("1 USD = " + result.rate + " " + result.to);
        }, function (message) {
            $("#course-converted").text("");
            Utils.toast(message, "danger");
        });
    }
};
