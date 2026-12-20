import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  Send,
  ExternalLink,
  CircleCheck,
  ShieldCheck,
  Inbox,
} from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../components/common/PageHeader";
import { useAuth } from "../hooks/useAuth";
import { contactService } from "../services/contactService";
import { externalUrl } from "../utils/links";

const LINKEDIN = externalUrl(import.meta.env.VITE_CONTACT_LINKEDIN);
const EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || "").trim();
const GITHUB = "https://github.com/Saipreetam2228/vydhya-2.0";

const TOPICS = [
  "Request my own copy",
  "Feedback",
  "Collaboration or opportunity",
  "Report a problem",
  "Other",
];

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  topic: TOPICS[0],
  message: "",
  website: "", // honeypot: real visitors never see this field
};

const inputCls = (hasError) =>
  `w-full h-10 px-3 text-sm border rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all ${
    hasError ? "border-red-400" : "border-gray-200 dark:border-gray-700"
  }`;

function Field({ label, optional, error, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
        {optional && (
          <span className="text-gray-400 font-normal ml-1">(optional)</span>
        )}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

function ReachRow({ icon: Icon, label, value, href }) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors group"
    >
      <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
        <Icon size={15} className="text-[#0F4C81] dark:text-[#4A90E2]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
          {value}
        </p>
      </div>
      <ExternalLink
        size={13}
        className="text-gray-300 group-hover:text-gray-500 flex-shrink-0"
      />
    </a>
  );
}

export default function Contact() {
  const { isAdmin } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name] || errors.contactWay) {
      setErrors((prev) => ({ ...prev, [name]: "", contactWay: "" }));
    }
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name";
    const email = form.email.trim();
    const phone = form.phone.replace(/[\s\-()]/g, "");
    if (email && !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email))
      e.email = "Enter a valid email address";
    if (phone && !/^\+?\d{10,14}$/.test(phone))
      e.phone = "Enter a valid phone number (10 to 14 digits)";
    if (!email && !phone)
      e.contactWay = "Please give an email address or a phone number so I can reply";
    if (form.message.trim().length < 10)
      e.message = "Please write at least 10 characters";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setSending(true);
    try {
      await contactService.send({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      });
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const text = Array.isArray(detail)
        ? detail[0]?.msg?.replace(/^Value error, /, "")
        : detail;
      if (err.response?.status !== 403) {
        toast.error(text || "Could not send your message. Please try again.");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Contact"
        subtitle="Questions, feedback, or want your own copy of VYDHYA? I would love to hear from you."
      />

      {isAdmin && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 dark:border-blue-900/40 bg-blue-50 dark:bg-blue-900/10 px-4 py-3">
          <p className="text-sm text-blue-900 dark:text-blue-200">
            You are signed in as admin. Messages from visitors arrive in your inbox.
          </p>
          <Link
            to="/messages"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C81] dark:text-[#4A90E2] hover:underline flex-shrink-0"
          >
            <Inbox size={14} /> Open Messages
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* ---------- Left: who and how ---------- */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#0F4C81] flex items-center justify-center text-white text-lg font-semibold">
                AS
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Alaghari Sai Preetam
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Creator of VYDHYA · Student developer
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mt-4">
              VYDHYA began as a school project and grew into a full web application.
              If you would like a private version for your clinic, college or team,
              with your own admin account and an empty database, tell me what you need.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5 space-y-2.5">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
              Reach me directly
            </h3>
            {LINKEDIN && (
              <ReachRow icon={ExternalLink} label="LinkedIn" value="Message me on LinkedIn" href={LINKEDIN} />
            )}
            {EMAIL && <ReachRow icon={Mail} label="Email" value={EMAIL} href={`mailto:${EMAIL}`} />}
            <ReachRow icon={ExternalLink} label="Source code" value="github.com/Saipreetam2228/vydhya-2.0" href={GITHUB} />
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-amber-100 dark:border-amber-900/40 bg-amber-50 dark:bg-amber-900/10 p-4">
            <ShieldCheck size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              This is a demo with fictional data. Please do not send real patient
              information through this form.
            </p>
          </div>
        </div>

        {/* ---------- Right: the form ---------- */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-5">
          {sent ? (
            <div className="text-center py-12">
              <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-4">
                <CircleCheck size={28} className="text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Message sent
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
                Thank you! I will reply to the email address or phone number you shared.
              </p>
              <button
                onClick={() => setSent(false)}
                className="mt-5 px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Send me a message
              </h3>

              <Field label="What is this about?">
                <select
                  name="topic"
                  value={form.topic}
                  onChange={handleChange}
                  className={inputCls(false)}
                >
                  {TOPICS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>

              <Field label="Your name" error={errors.name}>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Asha Rao"
                  maxLength={100}
                  className={inputCls(!!errors.name)}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Email" optional error={errors.email}>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputCls(!!errors.email || !!errors.contactWay)}
                  />
                </Field>
                <Field label="Phone" optional error={errors.phone}>
                  <div className="relative">
                    <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 98xxxxxxxx"
                      className={`${inputCls(!!errors.phone || !!errors.contactWay)} pl-9`}
                    />
                  </div>
                </Field>
              </div>
              {errors.contactWay ? (
                <p className="text-red-500 text-xs -mt-2">{errors.contactWay}</p>
              ) : (
                <p className="text-xs text-gray-400 -mt-2">
                  Give at least one, so I know where to reply.
                </p>
              )}

              <Field label="Your message" error={errors.message}>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={5}
                  maxLength={2000}
                  placeholder="Tell me about your clinic or project and what you need..."
                  className={`w-full px-3 py-2 text-sm border rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all resize-none ${
                    errors.message ? "border-red-400" : "border-gray-200 dark:border-gray-700"
                  }`}
                />
                <p className="text-xs text-gray-400 text-right mt-1">
                  {form.message.length} / 2000
                </p>
              </Field>

              {/* Honeypot: hidden from people, tempting for bots */}
              <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
                <label>
                  Website
                  <input
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-xs text-gray-400">
                  Your details are used only to reply to you.
                </p>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F4C81] text-white text-sm font-medium rounded-lg hover:bg-[#1a5f9e] transition-colors disabled:opacity-60"
                >
                  <Send size={14} />
                  {sending ? "Sending..." : "Send message"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
