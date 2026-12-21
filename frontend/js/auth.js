/*
 * Everything about the logged-in user on the frontend.
 * The JWT is stored in localStorage and sent with every request (see rest-client.js).
 *
 * Reading the payload is NOT verifying it: only the backend can verify the signature.
 * The frontend uses the role only to decide what to SHOW – the backend decides what is ALLOWED.
 */
const Auth = {
    saveToken: function (token) {
        localStorage.setItem(Constants.TOKEN_KEY, token);
    },

    getToken: function () {
        return localStorage.getItem(Constants.TOKEN_KEY);
    },

    /** Read the user from the token payload (the middle part of the JWT). */
    getUser: function () {
        const token = Auth.getToken();
        if (!token) return null;
        try {
            const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
            const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
            const payload = JSON.parse(new TextDecoder().decode(bytes));   // UTF-8 safe (č, ć, ž...)
            if (payload.exp * 1000 < Date.now()) {                          // expired
                Auth.clear();
                return null;
            }
            return payload.user;
        } catch (e) {
            Auth.clear();
            return null;
        }
    },

    isLoggedIn: function () {
        return Auth.getUser() !== null;
    },

    isAdmin: function () {
        const user = Auth.getUser();
        return user !== null && user.role === Constants.ADMIN_ROLE;
    },

    /** Where a user lands after login: the admin panel or the personal dashboard. */
    homeView: function () {
        return Auth.isAdmin() ? "#admin-dashboard" : "#user-dashboard";
    },

    clear: function () {
        localStorage.removeItem(Constants.TOKEN_KEY);
    },

    logout: function () {
        Auth.clear();
        Utils.toast("You have been logged out.", "info");
        window.location.hash = "#login";
    }
};
