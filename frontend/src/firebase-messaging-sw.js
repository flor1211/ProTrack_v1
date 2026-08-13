importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
    apiKey: "__FIREBASE_API_KEY__",
    authDomain: "__FIREBASE_AUTH_DOMAIN__",
    projectId: "__FIREBASE_PROJECT_ID__",
    storageBucket: "__FIREBASE_STORAGE_BUCKET__",
    messagingSenderId: "__FIREBASE_MESSAGING_SENDER_ID__",
    appId: "__FIREBASE_APP_ID__",
});
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    // console.log("[firebase-message-sw.js] Background message: ", payload);
    console.log("-------- protrack background payload");
    console.log(JSON.stringify(payload, null, 2));
    console.log("------")

    const notificationTitle = payload.data?.title || "ProTrack Notification";

    const notificationOptions = {
        body: payload.data?.body || "You have a new procurement notification",
        icon: "favicon.svg",
        data: {
            notification_id: payload.data?.notification_id || "",
            type: payload.data?.type || "",
            reference_id: payload.data?.reference_id || "",
        },
    };

    self.registration.showNotification(
        notificationTitle, notificationOptions
    );
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const notificationData = event.notification.data || {};
    const type = notificationData.type;
    const referenceId = notificationData.reference_id;
    console.log(type);
    console.log(referenceId);
    let targetUrl = "/supplier/notifications";

    // todo: kulang pa ng navigation mapping for all users
    if (type === "RFQ_INVITATION" && referenceId) targetUrl = `/supplier/rfqs/${referenceId}`;
    if (type === "PO_ISSUED" && referenceId) targetUrl = `/supplier/po/${referenceId}`;

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true,
        }).then((clientList) => {
            for (const client of clientList) {
                if ("focus" in client) {
                    client.focus();
                    if ("navigate" in client) return client.navigate(targetUrl);
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    )

})