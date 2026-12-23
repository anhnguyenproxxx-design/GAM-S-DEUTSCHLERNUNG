"use client";

// Anonymous per-browser identity used to scope learner_progress /
// learner_bookmarks rows until real auth is added (see migration notes).
const KEY = "glh-device-id";

export function getDeviceId(): string {
  if (typeof window === "undefined") return "server";
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(KEY, id);
  }
  return id;
}
