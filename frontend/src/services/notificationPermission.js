import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "../firebase";

import { registerDeviceToken } from "./notificationService";

let initialized = false;

export const initializeWebNotifications = async () => {

    if (initialized) return null;

    initialized = true;

    try {
        // if browser doesnt support notifs
        if (!("Notification" in window)) {
            console.warm("This browser does not suppoer notifications.")
            return null;
        }

        // Firebase Message isnt supported
        if (!messaging) {
            console.warn("Firebase Messaging is not supported in this browser")
            return null;
        }

        // Request permission
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
            console.log("Notification permission was not granted")
            return null;
        }

        const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
        console.log("Firebase messaging service worker registered: ", registration);

        // Generate FCM Token
        const token = await getToken(messaging, {
            vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
            serviceWorkerRegistration: registration,
        });

        if (!token) {
            console.warn("Firebase did not return an FCM token")
            return null;
        }

        console.log("FCM Web Token: ", token);

        // Register token
        const response = await registerDeviceToken(token, "WEB");
        if (!response) {
            console.warn("Failed to register web device token")
            return null;
        }

        console.log("Web device token registered successfully");

        return token;

    } catch (error) {

        console.error("Failed to initialize web notifications: ", error);
        return null;
    }

}

export const listenForForegroundMessages = (
    onNotification
) => {
    if (!messaging) {
        console.warn(
            "Firebase Messaging is not supported."
        );

        return () => { };
    }

    const unsubscribe = onMessage(
        messaging,
        (payload) => {
            console.log(
                "Foreground FCM message received:",
                payload
            );

            if (onNotification) {
                onNotification(payload);
            }
        }
    );

    return unsubscribe;
};