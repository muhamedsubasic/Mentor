/*
 * Admin – review moderation: every review, edit rating/comment, delete.
 * (Users write their reviews on the course-details page.)
 */
const AdminReviewsController = {
    reviews: [],

    init: function () {
        AdminReviewsController.load();

        Validation.attach("#review-form", Validation.RULES.review, AdminReviewsController.save);
        $("#confirm-delete-review").off("click").on("click", AdminReviewsController.remove);

        $("#reviews-table").off("click")
            .on("click", ".btn-edit", function () { AdminReviewsController.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminReviewsController.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        ReviewService.getAll(function (reviews) {
            AdminReviewsController.reviews = reviews;
            AdminReviewsController.render(reviews);
        });
    },

    render: function (reviews) {
        if (reviews.length === 0) {
            $("#reviews-table").html(Utils.emptyRow(7, "No reviews yet."));
            return;
        }
        $("#reviews-table").html(reviews.map(review => `
            <tr>
                <td>${Utils.escape(review.id)}</td>
                <td>${Utils.escape(review.course_name)}</td>
                <td>${Utils.escape(review.user_name)}</td>
                <td class="text-nowrap">${Utils.stars(review.rating)}</td>
                <td>${Utils.escape(review.comment || "–")}</td>
                <td>${Utils.formatDate(review.created_at)}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${Utils.escape(review.id)}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${Utils.escape(review.id)}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const review = AdminReviewsController.reviews.find(r => r.id === id);
        Validation.reset("#review-form");
        Utils.fillForm("#review-form", { id: review.id, rating: review.rating, comment: review.comment });
        Utils.showModal("#review-modal");
    },

    save: function (review) {
        Utils.block();
        ReviewService.update(review.id, review, function () {
            Utils.unblock();
            Utils.hideModal("#review-modal");
            Utils.toast("Review saved.");
            AdminReviewsController.load();
        }, function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");
        });
    },

    openDeleteModal: function (id) {
        const review = AdminReviewsController.reviews.find(r => r.id === id);
        $("#delete-review-name").text(review.user_name + " on " + review.course_name);
        $("#confirm-delete-review").data("id", id);
        Utils.showModal("#delete-review-modal");
    },

    remove: function () {
        Utils.block();
        ReviewService.remove($("#confirm-delete-review").data("id"), function () {
            Utils.unblock();
            Utils.hideModal("#delete-review-modal");
            Utils.toast("Review deleted.");
            AdminReviewsController.load();
        }, function (message) {
            Utils.unblock();
            Utils.hideModal("#delete-review-modal");
            Utils.toast(message, "danger");
        });
    }
};
