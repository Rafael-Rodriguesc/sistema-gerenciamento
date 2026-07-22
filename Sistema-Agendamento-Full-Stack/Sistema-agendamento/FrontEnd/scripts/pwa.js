(function () {
    "use strict";

    if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
            navigator.serviceWorker.register("sw.js").catch(() => {
                // O aplicativo continua funcional online se o navegador não aceitar o service worker.
            });
        });
    }
}());
