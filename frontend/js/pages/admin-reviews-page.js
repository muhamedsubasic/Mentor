/*
 * Admin – review moderation: every review, edit rating/comment, delete.
 * (Users write their reviews on the course-details page.)
 */
const AdminReviewsPage = {
    reviews: [],

    init: function () {
        AdminReviewsPage.load();

        $("#review-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            AdminReviewsPage.save(Utils.formData("#review-form"));
        });
        $("#confirm-delete-review").off("click").on("click", AdminReviewsPage.remove);

        $("#reviews-table").off("click")
            .on("click", ".btn-edit", function () { AdminReviewsPage.openEditModal($(this).data("id")); })
            .on("click", ".btn-delete", function () { AdminReviewsPage.openDeleteModal($(this).data("id")); });
    },

    load: function () {
        RestClient.get("reviews", function (reviews) {
            AdminReviewsPage.reviews = reviews;
            AdminReviewsPage.render(reviews);
        });
    },

    render: function (reviews) {
        if (reviews.length === 0) {
            $("#reviews-table").html(Utils.emptyRow(7, "No reviews yet."));
            return;
        }
        $("#reviews-table").html(reviews.map(review => `
            <tr>
                <td>${review.id}</td>
                <td>${Utils.escape(review.course_name)}</td>
                <td>${Utils.escape(review.user_name)}</td>
                <td class="text-nowrap">${Utils.stars(review.rating)}</td>
                <td>${Utils.escape(review.comment || "–")}</td>
                <td>${Utils.formatDate(review.created_at)}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-primary btn-edit" data-id="${review.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${review.id}" title="Delete"><i class="bi bi-trash"></i></button>
                </td>
            </tr>`).join(""));
    },

    openEditModal: function (id) {
        const review = AdminReviewsPage.reviews.find(r => r.id === id);
        Utils.fillForm("#review-form", { id: review.id, rating: review.rating, comment: review.comment });
        Utils.showModal("#review-modal");
    },

    save: function (review) {
        RestClient.put("reviews/" + review.id, review, function () {
            Utils.hideModal("#review-modal");
            Utils.toast("Review saved.");
            AdminReviewsPage.load();
        });
    },

    openDeleteModal: function (id) {
        const review = AdminReviewsPage.reviews.find(r => r.id === id);
        $("#delete-review-name").text(review.user_name + " on " + review.course_name);
        $("#confirm-delete-review").data("id", id);
        Utils.showModal("#delete-review-modal");
    },

    remove: function () {
        RestClient.delete("reviews/" + $("#confirm-delete-review").data("id"), function () {
            Utils.hideModal("#delete-review-modal");
            Utils.toast("Review deleted.");
            AdminReviewsPage.load();
        });
    }
};
