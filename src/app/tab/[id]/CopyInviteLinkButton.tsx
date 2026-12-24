"use client";

import { useState } from "react";

export function CopyInviteLinkButton({
  inviteCode,
  isOpen,
}: {
  inviteCode: string | null;
  isOpen: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  if (!inviteCode) {
    return (
      <p className="text-xs text-slate-600">
        Invite link unavailable — no invite code is set for this tournament.
      </p>
    );
  }

  const relativePath = `/tab/join/${inviteCode}`;

  async function handleCopy() {
    setCopyError(null);
    const fullUrl = `${window.location.origin}${relativePath}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(fullUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = fullUrl;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!ok) {
          throw new Error("Copy failed");
        }
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyError(`Copy manually: ${fullUrl}`);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 sm:w-auto"
        >
          {copied ? "Copied Invite Link!" : "Copy Invite Link"}
        </button>
        <code className="break-all rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs text-slate-800">
          {relativePath}
        </code>
      </div>

      {!isOpen && (
        <p className="text-xs text-amber-900">
          Note: Registration via this link is only accepted while status is{" "}
          <strong>Open</strong>.
        </p>
      )}

      {copyError && (
        <p className="break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800">
          {copyError}
        </p>
      )}
    </div>
  );
}
