"use client";

import { useEffect } from "react";

const SESSION_EXPIRY_KEY = "session_expires_at";
const SESSION_UPDATED_EVENT = "session-updated";

export function SessionExpiryHandler() {
  useEffect(() => {
    let expiryTimer: ReturnType<typeof setTimeout> | undefined;

    function clearSession() {
      sessionStorage.removeItem("access_token");
      sessionStorage.removeItem("refresh_token");
      sessionStorage.removeItem("user_id");
      sessionStorage.removeItem(SESSION_EXPIRY_KEY);

      if (window.location.pathname !== "/sign-in") {
        window.location.replace("/sign-in");
      }
    }

    function scheduleExpiry() {
      if (expiryTimer) {
        clearTimeout(expiryTimer);
      }

      const accessToken = sessionStorage.getItem("access_token");
      const expiresAt = Number(sessionStorage.getItem(SESSION_EXPIRY_KEY));

      if (!accessToken || !expiresAt) return;

      const remainingTime = expiresAt - Date.now();

      if (remainingTime <= 0) {
        clearSession();
        return;
      }

      expiryTimer = setTimeout(clearSession, remainingTime);
    }

    scheduleExpiry();

    window.addEventListener(SESSION_UPDATED_EVENT, scheduleExpiry);

    return () => {
      if (expiryTimer) {
        clearTimeout(expiryTimer);
      }

      window.removeEventListener(SESSION_UPDATED_EVENT, scheduleExpiry);
    };
  }, []);

  return null;
}
