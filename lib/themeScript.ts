// Shared by the root layout (which inlines the script on the server) and
// lib/theme.ts. Deliberately not a "use client" module: the server needs the
// actual string.
export const THEME_KEY = "atomica-appearance-v1";

// Runs in <head>, before anything is painted, so the page never flashes the
// wrong theme. Nothing saved, or "system", follows the phone.
export const THEME_SCRIPT = `(function(){var t="light";try{var s=localStorage.getItem("${THEME_KEY}");t=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){try{if(matchMedia("(prefers-color-scheme: dark)").matches)t="dark"}catch(_){}}document.documentElement.setAttribute("data-theme",t)})()`;
