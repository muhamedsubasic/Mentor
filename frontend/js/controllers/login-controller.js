/*
 * Login page – the first AJAX call of the application.
 */
const LoginController = {
    init: function () {
        Validation.reset("#login-form");
        Validation.attach("#login-form", Validation.RULES.login, LoginController.login);
    },

    login: function (credentials) {
        Utils.block();
        AuthService.login(credentials, function (response) {
            Utils.unblock();
            Auth.saveToken(response.token);
            Validation.reset("#login-form");
            Utils.toast("Welcome back, " + response.user.first_name + "!");
            window.location.hash = Auth.homeView();
        }, function (message) {
            Utils.unblock();
            Utils.toast(message, "danger");          // "Invalid email or password."
        });
    }
};
