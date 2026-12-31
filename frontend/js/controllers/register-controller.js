/*
 * Register page – creates a regular user account and logs in immediately.
 */
const RegisterController = {
    init: function () {
        Validation.reset("#register-form");
        Validation.attach("#register-form", Validation.RULES.register, RegisterController.register);
    },

    register: function (user) {
        Utils.block();
        AuthService.register(user, function (response) {
            Utils.unblock();
            Auth.saveToken(response.token);
            Validation.reset("#register-form");
            Utils.toast("Account created. Welcome, " + response.user.first_name + "!");
            window.location.hash = Auth.homeView();
        }, function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");          // e.g. "An account with this email already exists."
        });
    }
};
