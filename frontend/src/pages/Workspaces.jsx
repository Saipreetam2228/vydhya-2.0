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
  const [source, setSource] = useState("sample");
  const load = () => api.get("/spaces/").then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);
  const run = (request, then = load) =>
    request.then(then).catch((e) => toast.error(e.response?.data?.detail || `Failed (${e.response?.status || "no connection"})`));
  const download = (w) =>
    run(api.get("/spaces/export", { params: { space_id: w?.id }, responseType: "blob" }), (r) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(r.data);
      link.download = `vydhya-${w?.name || "all"}.zip`;
      link.click();
      URL.revokeObjectURL(link.href);
    });
  const remove = async (w) => {
    if (!w.active) return run(api.post(`/spaces/${w.id}/trash`));
    // the live one: move to the main workspace first, then send it to Trash
    const main = list.find((x) => !x.parent);
    const { data } = await api.post(`/spaces/${main.id}/switch`);
    login(data.user, data.access_token);
    await api.post(`/spaces/${w.id}/trash`);
    window.location.reload();
  };
  const create = (e) => {
    e.preventDefault();
    run(api.post("/spaces/", { name, source }), (r) =>
      run(api.post(`/spaces/${r.data.id}/switch`), (s) => openSession(login, s.data)),
    );
  };
  return (
    <div className="p-6 max-w-2xl space-y-4 text-gray-900 dark:text-white">
      <h2 className="text-xl font-semibold">My workspaces</h2>
      <p className="text-xs text-gray-500">Demo project: use fictional data only.</p>
      <form onSubmit={create} className="flex flex-wrap gap-2">
        <input required className="input-field flex-1" placeholder="Name, e.g. data1" value={name} onChange={(e) => setName(e.target.value)} />
        <select className="input-field w-auto" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="empty">Start empty</option>
          <option value="sample">Copy of VYDHYA data</option>
          <option value="copy">Copy of my live data</option>
        </select>
        <button className="btn-primary px-4 h-10">Create new</button>
      </form>
      <button className="text-sm underline" onClick={() => download()}>Download all (ZIP)</button>
      {list.filter((w) => !w.deleted).map((w) => (
        <div key={w.id} className="flex justify-between gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
          <p>{w.name}</p>
          <div className="flex gap-3 text-sm">
            <button onClick={() => download(w)}>Download</button>
            {w.active ? (
              <span className="text-green-500 font-semibold">● Live</span>
            ) : (
              <button onClick={() => run(api.post(`/spaces/${w.id}/switch`), (r) => openSession(login, r.data))}>Open</button>
            )}
            {w.parent && <button className="text-danger" onClick={() => remove(w)}>Delete</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Trash() {
  const [list, setList] = useState([]);
  const load = () => api.get("/spaces/").then((r) => setList(r.data.filter((w) => w.deleted)));
  useEffect(() => {
    load();
  }, []);
  const empty = () => {
    // eslint-disable-next-line no-alert
    if (window.confirm("Permanently delete everything in Trash?")) api.delete("/spaces/trash").then(load);
  };
  return (
    <div className="p-6 max-w-2xl space-y-4 text-gray-900 dark:text-white">
      <h2 className="text-xl font-semibold">Trash</h2>
      {list.length === 0 && <p className="text-sm text-gray-500">Trash is empty.</p>}
      {list.map((w) => (
        <div key={w.id} className="flex justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700">
          <p>{w.name}</p>
          <button className="text-sm" onClick={() => api.post(`/spaces/${w.id}/restore`).then(load)}>Restore</button>
        </div>
      ))}
      {list.length > 0 && <button className="text-danger text-sm" onClick={empty}>Empty Trash</button>}
    </div>
  );
}

function Admin() {
  const { isAdmin } = useAuth();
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
            <p className="font-medium">{w.name}</p>
            <p className="text-xs text-gray-500">{w.email} · {w.joined ? "Joined" : "Invited"}</p>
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
          <button onClick={() => remove(w)} className="text-danger text-sm">Delete</button>
        </div>
      ))}
    </div>
  );
}
