import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

export default function Workspaces() {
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
          <button onClick={() => remove(w)} className="text-danger text-sm">Delete</button>
        </div>
      ))}
    </div>
  );
}
