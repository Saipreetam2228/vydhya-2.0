import { useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import SettingsCard from "./SettingsCard";
import api from "../../services/api";
import { useAuth } from "../../hooks/useAuth";

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-50 dark:border-gray-800 last:border-0">
      <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="text-sm font-medium text-gray-900 dark:text-white">{children}</span>
    </div>
  );
}

function Dot({ ok }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${ok ? "bg-green-500" : "bg-red-500"}`} />
      {ok ? "Online" : "Unreachable"}
    </span>
  );
}

const apiHost = () => {
  try {
    return new URL(import.meta.env.VITE_API_BASE_URL).host;
  } catch {
    return "—";
  }
};

// Asks the server how it is doing and returns a plain result object
async function probe(isAdmin) {
  const t0 = performance.now();
  try {
    await api.get("/health");
    const ms = Math.round(performance.now() - t0);
    let info = null;
    if (isAdmin) {
      try {
        info = (await api.get("/settings/system")).data;
      } catch {
        /* extra details are optional */
      }
    }
    return { phase: "online", ms, info };
  } catch {
    return { phase: "offline" };
  }
}

export default function SystemStatusCard() {
  const { isAdmin } = useAuth();
  const [state, setState] = useState({ phase: "checking" });

  useEffect(() => {
    let active = true;
    probe(isAdmin).then((result) => active && setState(result));
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const check = () => {
    setState({ phase: "checking" });
    probe(isAdmin).then(setState);
  };

  const { phase, ms, info } = state;

  return (
    <SettingsCard
      icon={Activity}
      title="System status"
      subtitle="Is everything behind this app up and running?"
    >
      {phase === "checking" ? (
        <p className="text-sm text-gray-400">Checking...</p>
      ) : (
        <div>
          <Row label="API server">
            <Dot ok={phase === "online"} />
          </Row>
          {phase === "online" && (
            <>
              <Row label="Database">
                <Dot ok />
              </Row>
              <Row label="Response time">
                {ms} ms{ms > 3000 ? " (server was waking up)" : ""}
              </Row>
              {info && (
                <>
                  <Row label="Database type">{info.database}</Row>
                  <Row label="Email alerts for new messages">
                    {info.email_alerts ? "On" : "Off"}
                  </Row>
                  <Row label="Version">{info.version}</Row>
                </>
              )}
            </>
          )}
          <Row label="Server address">{apiHost()}</Row>
          {phase === "offline" && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              The free server may be starting up after a quiet period. Wait a minute and check again.
            </p>
          )}
        </div>
      )}
      <div className="flex justify-end mt-3">
        <button
          onClick={check}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <RefreshCw size={12} /> Check again
        </button>
      </div>
    </SettingsCard>
  );
}
