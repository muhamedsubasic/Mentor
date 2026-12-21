/*
 * Register page – creates a regular user account and logs in immediately.
 */
const RegisterPage = {
    init: function () {
        $("#register-form").off("submit").on("submit", function (event) {
            event.preventDefault();
            RestClient.post("auth/register", Utils.formData("#register-form"), function (response) {
                Auth.saveToken(response.token);
                $("#register-form")[0].reset();
                Utils.toast("Account created. Welcome, " + response.user.first_name + "!");
                window.location.hash = Auth.homeView();
            }, function (message) {
                Utils.toast(message, "danger");          // e.g. "An account with this email already exists."
            });
        });
    }
};
