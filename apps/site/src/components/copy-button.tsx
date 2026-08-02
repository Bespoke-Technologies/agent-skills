"use client";

import { useState } from "react";

export function CopyButton({
  value,
  label = "Copy command",
  className = "button",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [notice, setNotice] = useState<"" | "success" | "error">("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("success");
    } catch {
      setNotice("error");
    }
  };

  return (
    <span className="copy-control">
      <button className={className} type="button" onClick={copy}>
        {label}
      </button>
      {notice === "success" ? (
        <span className="notice success" role="status" aria-label="Copy feedback">
          Command copied.
        </span>
      ) : null}
      {notice === "error" ? (
        <span className="notice error" role="alert" aria-label="Copy feedback">
          Copy failed. Select the command text and copy it manually.
        </span>
      ) : null}
    </span>
  );
}
