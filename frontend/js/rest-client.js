/*
 * RestClient – the ONLY place that calls $.ajax. Only the files in js/services/ use it.
 *
 *   RestClient.get("courses", function (courses) { ... });
 *   RestClient.post("courses", { name: "..." }, function (course) { ... }, function (message) { ... });
 *
 * - sends and receives JSON
 * - adds "Authorization: Bearer <token>" to every request
 * - 401 -> token is missing/invalid/expired -> token removed, back to the login page
 * - 0   -> the backend cannot be reached
 */
const RestClient = {
    request: function (method, url, data, onSuccess, onError) {
        $.ajax({
            url: Constants.API_BASE_URL + url,
            type: method,
            contentType: "application/json",                  // the body is JSON ...
            dataType: "json",                                 // ... and so is the answer
            data: data ? JSON.stringify(data) : undefined,
            beforeSend: function (xhr) {
                const token = Auth.getToken();
                if (token) {
                    xhr.setRequestHeader("Authorization", "Bearer " + token);
                }
            },
            success: function (response) {
                if (onSuccess) onSuccess(response);
            },
            error: function (xhr) {
                RestClient.handleError(xhr, url, onError);
            }
        });
    },

    get: function (url, onSuccess, onError) {
        RestClient.request("GET", url, null, onSuccess, onError);
    },
    post: function (url, data, onSuccess, onError) {
        RestClient.request("POST", url, data, onSuccess, onError);
    },
    put: function (url, data, onSuccess, onError) {
        RestClient.request("PUT", url, data, onSuccess, onError);
    },
    delete: function (url, onSuccess, onError) {
        RestClient.request("DELETE", url, null, onSuccess, onError);
    },

    handleError: function (xhr, url, onError) {
        const message = (xhr.responseJSON && xhr.responseJSON.error)
            || (xhr.status === 0 ? "Cannot reach the server. Please try again later." : "Unexpected error (" + xhr.status + ").");

        // 401 on a normal request = the session is over. (On the login form itself it means "wrong password".)
        if (xhr.status === 401 && url !== "auth/login") {
            Utils.unblock();                       // onError is not called here, so release the page
            // an open modal would leave its dark backdrop over the login page
            $(".modal.show").each(function () { Utils.hideModal("#" + this.id); });
            Auth.clear();
            Utils.toast("Your session has expired. Please log in again.", "warning");
            window.location.hash = "#login";
            return;
        }
        if (onError) {
            onError(message, xhr);
        } else {
            Utils.toast(message, "danger");
        }
    }
};
