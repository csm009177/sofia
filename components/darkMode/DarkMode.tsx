'use client'
import { useState } from "react";

export default function DarkMode() {
  const [isDark, darkMode] = useState(false);
  console.log("darkmode", isDark);

  return <>
    <button onClick={() => darkMode(!isDark)}>
        darkmode
    </button>
  </>;
}
