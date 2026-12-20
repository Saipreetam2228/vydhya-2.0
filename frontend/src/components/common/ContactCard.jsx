import { Mail, ExternalLink } from "lucide-react";
import { externalUrl } from "../../utils/links";

// Small "get in touch" line shown on the login page.
// LinkedIn / email come from Netlify environment variables:
//   VITE_CONTACT_LINKEDIN, VITE_CONTACT_EMAIL
const LINKEDIN = externalUrl(import.meta.env.VITE_CONTACT_LINKEDIN);
const EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || "").trim();
const GITHUB = "https://github.com/Saipreetam2228/vydhya-2.0";

const linkClass =
  "inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C81] dark:text-[#4A90E2] hover:underline";

export default function ContactCard() {
  return (
    <div className="text-center mt-6">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Want VYDHYA for your clinic or project?
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 mt-1.5">
        {LINKEDIN && (
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={linkClass}>
            Message me on LinkedIn <ExternalLink size={11} />
          </a>
        )}
        {EMAIL && (
          <a href={`mailto:${EMAIL}`} className={linkClass}>
            <Mail size={12} /> Email
          </a>
        )}
        <a href={GITHUB} target="_blank" rel="noopener noreferrer" className={linkClass}>
          Source code <ExternalLink size={11} />
        </a>
      </div>
      <p className="text-[11px] text-gray-400 mt-2">
        Sign in as a guest to use the full contact form.
      </p>
    </div>
  );
}
