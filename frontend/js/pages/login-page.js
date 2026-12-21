/*
 * Login page – the first AJAX call of the application.
 */
const LoginPage = {
    init: function () {
        $("#login-form").off("submit").on("submit", function (event) {
            event.preventDefault();                       // no page reload – otherwise the password lands in the URL
            RestClient.post("auth/login", Utils.formData("#login-form"), function (response) {
                Auth.saveToken(response.token);
                $("#login-form")[0].reset();
                Utils.toast("Welcome back, " + response.user.first_name + "!");
                window.location.hash = Auth.homeView();
            }, function (message) {
                Utils.toast(message, "danger");          // "Invalid email or password."
            });
        });
    }
};
