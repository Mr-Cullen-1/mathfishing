import React from "react";
import { createRoot } from "react-dom/client";
import MathFishing, { mathFishingManifest } from "../../delivery/MathFishing.jsx";

// QA runner: mounts the exported single-file artifact the way the LMS would and
// forwards its callbacks to the parent over a MessageChannel (lms-game/v1).
let port = null;
const queue = [];
const send = (type, payload) => {
  const message = { protocol: "lms-game/v1", messageId: crypto.randomUUID?.() ?? String(Math.random()), type, payload };
  if (port) port.postMessage(message);
  else queue.push(message);
};

window.addEventListener("message", (event) => {
  if (event.data?.protocol !== "lms-game/v1" || event.data.type !== "init" || !event.ports[0]) return;
  port = event.ports[0];
  for (const message of queue.splice(0)) port.postMessage(message);
});

createRoot(document.getElementById("root")).render(
  <MathFishing
    classLevel={1}
    lang="uz"
    config={{ onEvent: (event) => send("event", event) }}
    onFinished={(result) => send("completed", result)}
    onExit={(metadata) => send("exited", metadata)}
  />,
);
send("ready", mathFishingManifest);
