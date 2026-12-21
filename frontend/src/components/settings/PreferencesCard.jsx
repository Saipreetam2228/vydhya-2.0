import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import SettingsCard from "./SettingsCard";
import {
  ROWS_OPTIONS,
  getRowsPerPage,
  setRowsPerPage,
  getTimeFormat,
  setTimeFormat,
} from "../../utils/preferences";

export default function PreferencesCard() {
  const [rows, setRows] = useState(getRowsPerPage);
  const [time, setTime] = useState(getTimeFormat);

  const changeRows = (e) => {
    const n = Number(e.target.value);
    setRows(n);
    setRowsPerPage(n);
    toast.success(`Tables will show ${n} rows per page`);
  };
  const changeTime = (format) => {
    setTime(format);
    setTimeFormat(format);
    toast.success(format === "24h" ? "Using 24-hour time" : "Using 12-hour time");
  };

  return (
    <SettingsCard
      icon={SlidersHorizontal}
      title="Preferences"
      subtitle="How lists and times are shown to you. Saved in this browser."
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Rows per page</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Applies to the Patients, Doctors and Appointments tables.
            </p>
          </div>
          <select
            aria-label="Rows per page"
            value={rows}
            onChange={changeRows}
            className="h-10 px-3 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            {ROWS_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} rows
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Time format</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Used for appointment times.</p>
          </div>
          <div className="flex gap-2" role="radiogroup" aria-label="Time format">
            {[
              ["12h", "12-hour (2:30 PM)"],
              ["24h", "24-hour (14:30)"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={time === value}
                onClick={() => changeTime(value)}
                className={`px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                  time === value
                    ? "border-[#0F4C81] bg-blue-50 dark:bg-blue-900/20 text-[#0F4C81] dark:text-[#4A90E2]"
                    : "border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SettingsCard>
  );
}
