/*
 * Small helpers used by many controllers.
 */
const Utils = {
    /** Bootstrap toast in the bottom-right corner. type: success | danger | warning | info */
    toast: function (message, type = "success") {
        const toast = $(`
            <div class="toast align-items-center text-bg-${type} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body"></div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>`);
        toast.find(".toast-body").text(message);
        $("#toast-container").append(toast);
        toast.on("hidden.bs.toast", function () { toast.remove(); });
        bootstrap.Toast.getOrCreateInstance(toast[0], { delay: 3500 }).show();
    },

    /** Read all fields of a <form> into an object: { name: "...", price: "..." } */
    formData: function (formSelector) {
        return Object.fromEntries(new FormData($(formSelector)[0]).entries());
    },

    /** Put the values of an object into the fields of a form (by name). */
    fillForm: function (formSelector, data) {
        const form = $(formSelector);
        Object.keys(data).forEach(function (key) {
            form.find('[name="' + key + '"]').val(data[key] === null ? "" : data[key]);
        });
    },

    showModal: function (selector) {
        bootstrap.Modal.getOrCreateInstance(document.querySelector(selector)).show();
    },

    hideModal: function (selector) {
        bootstrap.Modal.getOrCreateInstance(document.querySelector(selector)).hide();
    },

    /**
     * XSS protection: turn < > & " ' into HTML entities BEFORE putting data into HTML.
     * Use it for EVERY value from the API inside a template string.
     * (jQuery's .text() and .val() are safe already – .html() is NOT.)
     */
    escape: function (value) {
        return String(value === null || value === undefined ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    },

    /** Grey overlay while a request is running. baseZ: above Bootstrap modals (1055), below the toasts (2000). */
    block: function () {
        $.blockUI({
            message: '<div class="spinner-border text-light" role="status"></div>',
            css: { border: "none", background: "transparent" },
            baseZ: 1900,
            fadeIn: 0
        });
    },

    /** Must be called in BOTH callbacks (success and error) – otherwise the page stays locked. */
    unblock: function () {
        $.unblockUI({ fadeOut: 0 });
    },

    /** "199.99" -> "$199.99" */
    money: function (value, currency = "USD") {
        return Number(value || 0).toLocaleString("en-US", { style: "currency", currency: currency });
    },

    /** MySQL "2026-10-09 19:00:00" -> "9 Oct 2026" */
    formatDate: function (value) {
        if (!value) return "–";
        return new Date(String(value).replace(" ", "T")).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    },

    stars: function (rating) {
        let html = "";
        for (let i = 1; i <= 5; i++) {
            if (rating >= i) html += '<i class="bi bi-star-fill text-warning"></i>';
            else if (rating >= i - 0.5) html += '<i class="bi bi-star-half text-warning"></i>';
            else html += '<i class="bi bi-star text-warning"></i>';
        }
        return html;
    },

    /** The template ships 3 course and 3 trainer pictures – pick one by id (decoration only). */
    courseImage: function (id) {
        return "assets/img/course-" + ((Number(id) - 1) % 3 + 1) + ".jpg";
    },

    trainerImage: function (id) {
        return "assets/img/trainers/trainer-" + ((Number(id) - 1) % 3 + 1) + ".jpg";
    },

    /** A table row that spans all columns: "No purchases yet." */
    emptyRow: function (columns, text) {
        return '<tr><td colspan="' + columns + '" class="text-center text-muted py-4">' + Utils.escape(text) + "</td></tr>";
    },

    /** Simple <option> list for a <select>. */
    options: function (items, valueKey, labelFn, placeholder) {
        let html = placeholder ? '<option value="">' + Utils.escape(placeholder) + "</option>" : "";
        items.forEach(function (item) {
            html += '<option value="' + Utils.escape(item[valueKey]) + '">' + Utils.escape(labelFn(item)) + "</option>";
        });
        return html;
    },

    /** Remember which course the course-details view must show, then open it. */
    openCourse: function (id) {
        sessionStorage.setItem(Constants.COURSE_KEY, id);
        if (window.location.hash === "#course-details") {
            CourseDetailsController.init();
        } else {
            window.location.hash = "#course-details";
        }
    }
};
