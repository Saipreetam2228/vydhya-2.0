import { Mail, ExternalLink, Handshake } from "lucide-react";

// Contact details come from environment variables, so nothing personal is
// stored in the code. Set them in Netlify (or frontend/.env locally):
//   VITE_CONTACT_LINKEDIN = your LinkedIn profile link
//   VITE_CONTACT_EMAIL    = the email you want to show (optional)
const LINKEDIN = import.meta.env.VITE_CONTACT_LINKEDIN;
const EMAIL = import.meta.env.VITE_CONTACT_EMAIL;
const GITHUB = "https://github.com/Saipreetam2228/vydhya-2.0";

const MAIL_LINK = EMAIL
  ? `mailto:${EMAIL}?subject=${encodeURIComponent(
      "VYDHYA 2.0 - I would like my own workspace"
    )}&body=${encodeURIComponent(
      "Hi,\n\nName:\nClinic / organisation:\nWhat I need:\n\nThanks!"
    )}`
  : null;

const linkClass =
  "inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C81] dark:text-[#4A90E2] hover:underline";

// variant="compact" -> one small line (used on the login page)
// variant="full"    -> a proper card (used in Settings)
export default function ContactCard({ variant = "full" }) {
  if (variant === "compact") {
    return (
      <div className="text-center mt-6">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Want VYDHYA for your clinic or project?
        </p>
        <div className="flex items-center justify-center gap-4 mt-1.5">
          {LINKEDIN && (
            <a href={LINKEDIN} target="_blank" rel="noreferrer" className={linkClass}>
              Message me on LinkedIn <ExternalLink size={11} />
            </a>
          )}
          {MAIL_LINK && (
            <a href={MAIL_LINK} className={linkClass}>
              <Mail size={12} /> Email
            </a>
          )}
          <a href={GITHUB} target="_blank" rel="noreferrer" className={linkClass}>
            Source code <ExternalLink size={11} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="flex items-start gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-800">
        <div className="w-8 h-8 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Handshake size={15} className="text-green-600" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            Contact &amp; get your own copy
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Want VYDHYA for your clinic, college project or team?
          </p>
        </div>
      </div>
      <div className="p-5 space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          This site is a demo with <strong>fictional data</strong>. If you would
          like your own private version, with your own admin account and an
          empty database, get in touch and tell me what you need.
        </p>
        <div className="flex flex-wrap gap-2">
          {MAIL_LINK && (
            <a
              href={MAIL_LINK}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0F4C81] text-white text-sm font-medium rounded-lg hover:bg-[#1a5f9e] transition-colors"
            >
              <Mail size={14} /> Request your own copy
            </a>
          )}
          {LINKEDIN && (
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Message on LinkedIn <ExternalLink size={13} />
            </a>
          )}
          <a
            href={GITHUB}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            View source code <ExternalLink size={13} />
          </a>
        </div>
        <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2">
          Please do not enter real patient information on this demo site.
        </p>
      </div>
    </div>
  );
}
