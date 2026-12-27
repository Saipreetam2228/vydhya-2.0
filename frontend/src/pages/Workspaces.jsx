import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

export default function Workspaces() {
  const { user } = useAuth();
  return user?.role === "user" ? <Mine /> : <Admin />;
}

const openSession = (login, data) => {
  login(data.user, data.access_token);
  window.location.href = "/";
};

function Mine() {
  const { login } = useAuth();
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [source, setSource] = useState("empty");
  const load = () => api.get("/spaces/").then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);
  const run = (request, then = load) =>
    request.then(then).catch((e) => toast.error(e.response?.data?.detail || "Something went wrong"));
  const create = (e) => {
    e.preventDefault();
    run(api.post("/spaces/", { name, source }), () => {
      setName("");
      load();
    });
  };
  return (
    <div className="p-6 max-w-2xl space-y-4 text-gray-900 dark:text-white">
      <h2 className="text-xl font-semibold">My workspaces</h2>
      <p className="text-xs text-gray-500">The VYDHYA admin can view your workspaces. Use fictional data only.</p>
      <form onSubmit={create} className="flex flex-wrap gap-2">
        <input required className="input-field flex-1" placeholder="Name, e.g. data1" value={name} onChange={(e) => setName(e.target.value)} />
        <select className="input-field w-auto" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="empty">Start empty</option>
          <option value="sample">Sample data</option>
          <option value="copy">Copy of current</option>
        </select>
        <button className="btn-primary px-4 h-10">Create new</button>
      </form>
      {list.map((w) => (
        <div key={w.id} className="flex justify-between gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
          <p>{w.name} {w.active && "· current"} {w.deleted && "· in Trash"}</p>
          <div className="flex gap-3 text-sm">
            {w.deleted ? (
              <button onClick={() => run(api.post(`/spaces/${w.id}/restore`))}>Restore</button>
            ) : (
              !w.active && <button onClick={() => run(api.post(`/spaces/${w.id}/switch`), (r) => openSession(login, r.data))}>Open</button>
            )}
            {w.parent && !w.active && !w.deleted && (
              <button className="text-danger" onClick={() => run(api.post(`/spaces/${w.id}/trash`))}>Delete</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function Admin() {
  const { isAdmin, user, token, login } = useAuth();
  const view = async (w) => {
    const { data } = await api.post(`/workspaces/${w.id}/view`);
    localStorage.setItem("vydhya_admin", JSON.stringify({ user, token }));
    openSession(login, data);
  };
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const load = () => api.get("/workspaces/").then((r) => setList(r.data));
  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);
  if (!isAdmin) return <p className="p-6 text-gray-500">Admin only.</p>;

  const run = async (request, message) => {
    try {
      await request;
      toast.success(message);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    }
  };
  const create = (e) => {
    e.preventDefault();
    run(api.post("/workspaces/", { name, email }), "Workspace created");
    setName("");
    setEmail("");
  };
  const remove = (w) => {
    // eslint-disable-next-line no-alert
    const typed = window.prompt(`This deletes all data in it. Type "${w.name}" to confirm.`);
    if (typed !== null) run(api.delete(`/workspaces/${w.id}`, { params: { confirm: typed } }), "Deleted");
  };

  return (
    <div className="p-6 max-w-2xl space-y-4 text-gray-900 dark:text-white">
      <h2 className="text-xl font-semibold">Workspaces</h2>
      <p className="text-sm text-gray-500">Give access by email. Each person gets their own empty organisation.</p>
      <form onSubmit={create} className="flex flex-wrap gap-2">
        <input required className="input-field flex-1" placeholder="Section name" value={name} onChange={(e) => setName(e.target.value)} />
        <input required type="email" className="input-field flex-1" placeholder="Their Gmail" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn-primary px-4 h-10">Create new</button>
      </form>
      {list.map((w) => (
        <div key={w.id} className="flex items-center justify-between gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
          <div>
            <p className="font-medium">{w.name} {w.new && <span className="text-xs text-cyan-500">New: created by {w.email}</span>}</p>
            <p className="text-xs text-gray-500">{w.email} · {w.deleted ? "In Trash" : w.parent ? "Extra workspace" : w.joined ? "Joined" : "Invited"}</p>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(`You're invited to VYDHYA. Open ${window.location.origin}/login and choose "Continue with Google" using ${w.email}`);
              toast.success("Invite copied");
            }}
            className="ml-auto text-sm text-blue-500"
          >
            Copy invite
          </button>
          {!w.deleted && <button onClick={() => view(w)} className="ml-auto text-sm">View</button>}
          <button onClick={() => remove(w)} className="text-danger text-sm">Delete</button>
        </div>
      ))}
    </div>
  );
}
