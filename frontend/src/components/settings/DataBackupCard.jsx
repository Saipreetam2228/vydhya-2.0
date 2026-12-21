import { useState } from "react";
import { DatabaseBackup, Download } from "lucide-react";
import toast from "react-hot-toast";
import SettingsCard from "./SettingsCard";
import { patientService } from "../../services/patientService";
import { doctorService } from "../../services/doctorService";
import { appointmentService } from "../../services/appointmentService";
import { toCsv, downloadCsv } from "../../utils/csv";

const today = () => new Date().toISOString().slice(0, 10);
const fullName = (x, prefix = "") => (x ? `${prefix}${x.first_name} ${x.last_name}` : "");

const DATASETS = {
  patients: {
    label: "Patients",
    load: async () => ({ rows: await patientService.getAll() }),
    columns: () => [
      { header: "Patient ID", value: (r) => r.patient_id },
      { header: "First name", value: (r) => r.first_name },
      { header: "Last name", value: (r) => r.last_name },
      { header: "Age", value: (r) => r.age },
      { header: "Gender", value: (r) => r.gender },
      { header: "Date of birth", value: (r) => r.dob },
      { header: "Contact", value: (r) => r.contact },
      { header: "Email", value: (r) => r.email },
      { header: "Address", value: (r) => r.address },
      { header: "Department", value: (r) => r.department },
      { header: "Status", value: (r) => r.status },
    ],
  },
  doctors: {
    label: "Doctors",
    load: async () => ({ rows: await doctorService.getAll() }),
    columns: () => [
      { header: "Doctor ID", value: (r) => r.doctor_id },
      { header: "First name", value: (r) => r.first_name },
      { header: "Last name", value: (r) => r.last_name },
      { header: "Specialty", value: (r) => r.specialty },
      { header: "Experience (years)", value: (r) => r.experience_years },
      { header: "Contact", value: (r) => r.contact },
      { header: "Email", value: (r) => r.email },
      { header: "Status", value: (r) => r.status },
    ],
  },
  appointments: {
    label: "Appointments",
    load: async () => {
      const [rows, patients, doctors] = await Promise.all([
        appointmentService.getAll(),
        patientService.getAll(),
        doctorService.getAll(),
      ]);
      return { rows, patients, doctors };
    },
    columns: ({ patients = [], doctors = [] }) => [
      { header: "Appointment ID", value: (r) => r.appointment_id },
      { header: "Patient", value: (r) => fullName(patients.find((p) => p.id === r.patient_id)) },
      { header: "Doctor", value: (r) => fullName(doctors.find((d) => d.id === r.doctor_id), "Dr. ") },
      { header: "Date", value: (r) => r.appointment_date },
      { header: "Time", value: (r) => String(r.appointment_time || "").slice(0, 5) },
      { header: "Reason", value: (r) => r.reason },
      { header: "Status", value: (r) => r.status },
    ],
  },
};

export default function DataBackupCard() {
  const [busy, setBusy] = useState("");

  const exportOne = async (key) => {
    const ds = DATASETS[key];
    const data = await ds.load();
    downloadCsv(`vydhya-${key}-${today()}.csv`, toCsv(ds.columns(data), data.rows));
    return data.rows.length;
  };

  const run = async (key) => {
    setBusy(key);
    try {
      if (key === "all") {
        const counts = [];
        for (const k of Object.keys(DATASETS)) counts.push(await exportOne(k));
        toast.success(`Downloaded 3 files (${counts.reduce((a, b) => a + b, 0)} records)`);
      } else {
        const n = await exportOne(key);
        toast.success(`Downloaded ${n} ${DATASETS[key].label.toLowerCase()}`);
      }
    } catch {
      toast.error("Could not export the data. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const btn =
    "inline-flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50";

  return (
    <SettingsCard
      icon={DatabaseBackup}
      title="Data & backup"
      subtitle="Download your records as spreadsheets (CSV). A handy safety copy."
    >
      <div className="flex flex-wrap gap-2">
        {Object.entries(DATASETS).map(([key, ds]) => (
          <button key={key} onClick={() => run(key)} disabled={!!busy} className={btn}>
            <Download size={14} />
            {busy === key ? "Preparing..." : ds.label}
          </button>
        ))}
        <button
          onClick={() => run("all")}
          disabled={!!busy}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-[#0F4C81] text-white rounded-lg hover:bg-[#1a5f9e] transition-colors disabled:opacity-50"
        >
          <Download size={14} />
          {busy === "all" ? "Preparing..." : "Download all"}
        </button>
      </div>
      <p className="text-xs text-gray-400 mt-3">
        Files open in Excel or Google Sheets. Keep them private: they contain patient details.
      </p>
    </SettingsCard>
  );
}
