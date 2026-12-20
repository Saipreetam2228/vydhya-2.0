import api from "./api";

export const contactService = {
  // Any logged-in visitor (guest or admin) can send a message
  send: async (data) => (await api.post("/contact", data)).data,

  // Admin only
  list: async () => (await api.get("/contact/messages")).data,
  unreadCount: async () => (await api.get("/contact/unread-count")).data.unread,
  setRead: async (id, isRead) =>
    (await api.patch(`/contact/messages/${id}`, { is_read: isRead })).data,
  remove: async (id) => {
    await api.delete(`/contact/messages/${id}`);
  },
};
