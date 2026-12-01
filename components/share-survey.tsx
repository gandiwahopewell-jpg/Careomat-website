"use client";

import { useEffect, useState } from "react";
import { Check, Link2, Mail, MessageCircle, Share2 } from "lucide-react";
import { SURVEY_URL } from "@/lib/survey";

const SHARE_TITLE = "Careomat Care Technology Survey";
const SHARE_TEXT =
  "Help shape simpler care technology: a 3-minute survey for care providers on paperwork, admin and the tools that would help most.";

// Each channel gets its own utm_source so responses record where they came from.
const linkFor = (source: string) => `${SURVEY_URL}?utm_source=${source}`;

const buttonClass =
  "inline-flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm font-medium transition-colors hover:border-primary/60 hover:text-primary";

export function ShareSurvey() {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator.share === "function");
  }, []);

  async function nativeShare() {
    try {
      await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: linkFor("share") });
    } catch {
      // Dismissed by the user, nothing to do.
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(linkFor("link"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link:", linkFor("link"));
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {canShare && (
        <button type="button" onClick={nativeShare} className={buttonClass}>
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share
        </button>
      )}
      <button type="button" onClick={copyLink} className={buttonClass}>
        {copied ? (
          <Check className="h-4 w-4 text-primary" aria-hidden="true" />
        ) : (
          <Link2 className="h-4 w-4" aria-hidden="true" />
        )}
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(linkFor("linkedin"))}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass}
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        LinkedIn
      </a>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${linkFor("whatsapp")}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass}
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        WhatsApp
      </a>
      <a
        href={`mailto:?subject=${encodeURIComponent(SHARE_TITLE)}&body=${encodeURIComponent(
          `${SHARE_TEXT}\n\n${linkFor("email")}`
        )}`}
        className={buttonClass}
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
        Email
      </a>
    </div>
  );
}
