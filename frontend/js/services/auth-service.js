/*
 * AuthService – the requests for /auth. (The token itself is kept by Auth in js/auth.js.)
 */
const AuthService = {
    login: function (credentials, onSuccess, onError) {
        RestClient.post("auth/login", credentials, onSuccess, onError);
    },

    register: function (user, onSuccess, onError) {
        RestClient.post("auth/register", user, onSuccess, onError);
    },

    getProfile: function (onSuccess, onError) {
        RestClient.get("auth/me", onSuccess, onError);
    },

    updateProfile: function (profile, onSuccess, onError) {
        RestClient.put("auth/me", profile, onSuccess, onError);
    }
};
