(function () {
    if (typeof window.Cap !== "function") {
        console.error("Cap widget failed to load.");
        return;
    }

    const cap = new window.Cap({
        apiEndpoint: "/cap/",
        workers: navigator.hardwareConcurrency || 4
    });

    window.grecaptcha = {
        ready(callback) {
            if (typeof callback === "function") {
                callback();
            }
        },

        execute(siteKey, options = {}) {
            return cap.solve().then(({ token }) => {
                if (!token) {
                    throw new Error("Cap returned an empty token.");
                }

                cap.reset();

                return token;
            });
        }
    };

    window.captchaCallbackComplete = true;

    window.captchaCallbackHook?.();
})();