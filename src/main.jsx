import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import MathFishing from "./MathFishing.jsx";

// Stand-alone harness for local development only. The LMS never loads this
// file: it mounts the default export of delivery/MathFishing.jsx instead.
function Harness() {
  const [round, setRound] = useState(0);
  return (
    <MathFishing
      key={round}
      classLevel={1}
      lang="uz"
      config={{ onEvent: (event) => console.info("[event]", event) }}
      onFinished={(result) => console.info("[finished]", result)}
      onExit={(metadata) => {
        console.info("[exit]", metadata);
        setRound((value) => value + 1);
      }}
    />
  );
}

createRoot(document.getElementById("root")).render(<Harness />);
