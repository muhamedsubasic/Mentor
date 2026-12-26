/*
 * Client-side validation with jQuery Validation (https://jqueryvalidation.org).
 *
 * The rules MIRROR the backend rules (backend/utils/Validator.php + services):
 *  - client side  = fast feedback for the user (no request is sent for an invalid form)
 *  - server side  = the real protection (anybody can skip the browser and call the API directly)
 *
 * Rules that need the database (email already exists, course already bought...) are only on the server;
 * its message is shown in a toast.
 */

/* Bootstrap 5 look: red border on the field, message below it */
$.validator.setDefaults({
    errorElement: "div",
    errorClass: "invalid-feedback",
    highlight: function (element) { $(element).addClass("is-invalid"); },
    unhighlight: function (element) { $(element).removeClass("is-invalid"); },
    errorPlacement: function (error, element) {
        if (element.parent(".input-group").length) {
            error.insertAfter(element.parent());
        } else if (element.is(".form-check-input")) {
            error.appendTo(element.parent());        // below the label of the checkbox
        } else {
            error.insertAfter(element);
        }
    },
    // The backend trims text before it checks it, so "   " is empty here too. Passwords are never changed.
    normalizer: function (value) {
        return typeof value === "string" && this.type !== "password" ? value.trim() : value;
    }
});

/* Custom rules. this.optional(element) lets an empty field pass – "required" decides if it may be empty. */

/* Validator::password() */
$.validator.addMethod("strongPassword", function (value, element) {
    return this.optional(element) || (value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value));
}, "At least 8 characters, including a letter and a number.");

/* Validator::email() – the "email" rule of the plugin accepts "a@b", PHP needs a domain with a dot */
$.validator.addMethod("emailAddress", function (value, element) {
    return this.optional(element) || /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value);
}, "Please enter a valid email address.");

/* CurrencyService::convert() */
$.validator.addMethod("currencyCode", function (value, element) {
    return this.optional(element) || /^[A-Za-z]{3}$/.test(value);
}, "Please choose a 3-letter currency code.");

const Validation = {
    /**
     * Attach validation to a form. onValid(data) is called only when every rule passes.
     * Calling it on every visit of the view is harmless: a form keeps its first validator.
     */
    attach: function (formSelector, rules, onValid) {
        const form = $(formSelector);
        if (form.data("validator")) return;              // already attached on an earlier visit
        form.validate({
            rules: rules,
            messages: Validation.MESSAGES,
            submitHandler: function () {
                onValid(Utils.formData(formSelector));
                return false;                            // never do a normal (page reloading) submit
            }
        });
    },

    /** Clear values, messages and red borders (e.g. when a modal is opened again). */
    reset: function (formSelector) {
        const form = $(formSelector);
        form[0].reset();
        form.find("input[type=hidden]").val("");         // the browser's reset() keeps hidden values (the id!)
        if (form.data("validator")) form.validate().resetForm();
        form.find(".is-invalid").removeClass("is-invalid");
    },

    /* Better texts than the default ones, by field name */
    MESSAGES: {
        password_confirm: { equalTo: "Passwords do not match." },
        terms: { required: "Please accept the Terms of Service." }
    },

    /* One entry per form, one key per NAME attribute of an input */
    RULES: {
        // AuthService::login
        login: {
            email: { required: true, emailAddress: true },
            password: { required: true }
        },
        // AuthService::register + UserService::validate
        register: {
            first_name: { required: true, minlength: 2, maxlength: 50 },
            last_name: { required: true, minlength: 2, maxlength: 50 },
            email: { required: true, emailAddress: true, maxlength: 100 },
            password: { required: true, strongPassword: true },
            password_confirm: { required: true, equalTo: "#register-password" },
            terms: { required: true }                    // only a question of the form, not of the API
        },
        // AuthService::update_profile – an empty password keeps the current one
        profile: {
            first_name: { required: true, minlength: 2, maxlength: 50 },
            last_name: { required: true, minlength: 2, maxlength: 50 },
            password: { strongPassword: true },
            password_confirm: { equalTo: "#profile-password" }
        },
        // UserService::validate
        user: {
            first_name: { required: true, minlength: 2, maxlength: 50 },
            last_name: { required: true, minlength: 2, maxlength: 50 },
            email: { required: true, emailAddress: true, maxlength: 100 },
            role: { required: true },
            // required only when CREATING a user (the hidden id field is empty)
            password: { required: () => !$("#user-form [name=id]").val(), strongPassword: true }
        },
        // CategoryService::validate
        category: {
            name: { required: true, minlength: 2, maxlength: 100 }
        },
        // TrainerService::validate
        trainer: {
            first_name: { required: true, minlength: 2, maxlength: 50 },
            last_name: { required: true, minlength: 2, maxlength: 50 },
            specialty: { minlength: 2, maxlength: 100 }
        },
        // CourseService::validate
        course: {
            name: { required: true, minlength: 2, maxlength: 150 },
            category_id: { required: true },
            trainer_id: { required: true },
            price: { required: true, number: true, range: [0, 99999999.99] }
        },
        // PurchaseService::validate
        purchase: {
            user_id: { required: true },
            course_id: { required: true }
        },
        // ReviewService::validate (admin modal and course details)
        review: {
            rating: { required: true, digits: true, range: [1, 5] },
            comment: { maxlength: 1000 }
        },
        // CurrencyService::convert (course details and my purchases)
        currency: {
            to: { required: true, currencyCode: true }
        },
        // ContactService::validate
        contact: {
            name: { required: true, minlength: 2, maxlength: 100 },
            email: { required: true, emailAddress: true, maxlength: 100 },
            subject: { required: true, minlength: 2, maxlength: 150 },
            message: { required: true, minlength: 10, maxlength: 2000 }
        },
        // The search on the courses page: everything is optional (empty = all courses)
        courseFilter: {}
    }
};
