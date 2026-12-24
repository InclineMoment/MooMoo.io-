(function () {
    const cap = new window.Cap({
        apiEndpoint: "/cap/",
        workers: navigator.hardwareConcurrency || 4
    });

    window.grecaptcha = {
        execute: function (siteKey, options = {}) {
            return cap.solve({
                action: options.action || "homepage"
            }).then(function ({ token }) {
                return token;
            });
        }
    };
})();