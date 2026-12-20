import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Mail, MailOpen, Phone, Reply, Trash2, Inbox } from "lucide-react";
import toast from "react-hot-toast";
import PageHeader from "../components/common/PageHeader";
import Modal from "../components/common/Modal";
import { useAuth } from "../hooks/useAuth";
import { contactService } from "../services/contactService";

// The server stores times in UTC; make sure the browser reads them that way
function formatWhen(value) {
  if (!value) return "";
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`;
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Messages() {
  const { isAdmin } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    contactService
      .list()
      .then((rows) => active && setMessages(rows))
      .catch(() => toast.error("Failed to load messages"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/" replace />;

  const toggleRead = async (m) => {
    try {
      const updated = await contactService.setRead(m.id, !m.is_read);
      setMessages((prev) => prev.map((x) => (x.id === m.id ? updated : x)));
    } catch {
      toast.error("Could not update the message");
    }
  };

  const confirmDelete = async () => {
    try {
      await contactService.remove(toDelete.id);
      setMessages((prev) => prev.filter((x) => x.id !== toDelete.id));
      toast.success("Message deleted");
    } catch {
      toast.error("Could not delete the message");
    } finally {
      setToDelete(null);
    }
  };

  const unread = messages.filter((m) => !m.is_read).length;
  const shown = filter === "Unread" ? messages.filter((m) => !m.is_read) : messages;

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Messages"
        subtitle={
          loading
            ? "Loading..."
            : `${messages.length} message${messages.length !== 1 ? "s" : ""} · ${unread} unread`
        }
      />

      <div className="flex items-center gap-2">
        {["All", "Unread"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === f
                ? "bg-[#0F4C81] text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-[#0F4C81] border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm text-gray-400">Loading messages...</p>
        </div>
      ) : shown.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-12 text-center">
          <Inbox size={28} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {filter === "Unread" ? "No unread messages." : "No messages yet. They will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((m) => (
            <div
              key={m.id}
              className={`bg-white dark:bg-gray-900 rounded-xl border p-5 ${
                m.is_read
                  ? "border-gray-100 dark:border-gray-800"
                  : "border-blue-200 dark:border-blue-800 shadow-sm"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {!m.is_read && (
                    <span className="w-2 h-2 rounded-full bg-[#4A90E2] flex-shrink-0" title="Unread" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {m.name}
                    </p>
                    <p className="text-xs text-gray-400">{formatWhen(m.created_at)}</p>
                  </div>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-[#0F4C81] dark:text-[#4A90E2]">
                  {m.topic}
                </span>
              </div>

              <p className="text-sm text-gray-700 dark:text-gray-300 mt-3 whitespace-pre-wrap break-words">
                {m.message}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  {m.email && (
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`}
                      className="inline-flex items-center gap-1.5 text-[#0F4C81] dark:text-[#4A90E2] hover:underline"
                    >
                      <Reply size={13} /> Reply to {m.email}
                    </a>
                  )}
                  {m.phone && (
                    <a
                      href={`tel:${m.phone}`}
                      className="inline-flex items-center gap-1.5 text-[#0F4C81] dark:text-[#4A90E2] hover:underline"
                    >
                      <Phone size={13} /> {m.phone}
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleRead(m)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  >
                    {m.is_read ? <Mail size={13} /> : <MailOpen size={13} />}
                    {m.is_read ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    onClick={() => setToDelete(m)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Delete message" size="sm">
        <div className="text-center">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
            <Trash2 size={20} className="text-red-500" />
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">Delete the message from</p>
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-5">{toDelete?.name}?</p>
          <div className="flex gap-2">
            <button
              onClick={() => setToDelete(null)}
              className="flex-1 px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="flex-1 px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium"
            >
              Yes, Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
