import React, { useMemo, useState } from "react";
import type { AttendanceRow, AttendanceSheetData } from "../types";
import { Plus, Trash2, Eye, RotateCcw, Save } from "lucide-react";

type Props = {
  initialData: AttendanceSheetData;
  onSubmit: (data: AttendanceSheetData) => void;
  onPreview: (data: AttendanceSheetData) => void;
  isPreview: boolean;
};

const DRAFT_KEY = "attendance-sheet-draft";

function toNumber(v: number | string | undefined | null) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function newEmptyRow(): AttendanceRow {
  return {
    roomNo: "",
    supervisorName: "",
    allotted: 0,
    absent: 0,
    present: 0,
    additionalAllowed: 0,
    totalPresent: 0,
    absentSeatNumbers: "",
  };
}

function ensurePRNs(prns: string[], length = 10) {
  const copy = [...(prns || [])];
  while (copy.length < length) copy.push("");
  return copy.slice(0, length);
}

export default function AttendanceForm({ initialData, onSubmit, onPreview, isPreview }: Props) {
  const [formData, setFormData] = useState<AttendanceSheetData>(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as AttendanceSheetData;
        return {
          ...initialData,
          ...parsed,
          attendanceRows: parsed.attendanceRows?.length ? parsed.attendanceRows : initialData.attendanceRows,
          additionalPRNs: ensurePRNs(parsed.additionalPRNs ?? initialData.additionalPRNs, 10),
        };
      } catch {
        return initialData;
      }
    }
    return initialData;
  });

  // Always keep PRNs length = 10
  const prns = useMemo(() => ensurePRNs(formData.additionalPRNs, 10), [formData.additionalPRNs]);

  const setField = (key: keyof AttendanceSheetData, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, logoUrl: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const updateRow = (index: number, patch: Partial<AttendanceRow>) => {
    setFormData((prev) => {
      const rows = [...(prev.attendanceRows ?? [])];
      const current = rows[index] ?? newEmptyRow();
      const next: AttendanceRow = { ...current, ...patch };

      // Recalculate present / totalPresent
      const allotted = toNumber(next.allotted);
      const absent = toNumber(next.absent);
      const additional = toNumber(next.additionalAllowed);

      next.present = Math.max(0, allotted - absent);
      next.totalPresent = next.present + additional;

      rows[index] = next;
      return { ...prev, attendanceRows: rows };
    });
  };

  const addRow = () => {
    setFormData((prev) => ({
      ...prev,
      attendanceRows: [...(prev.attendanceRows ?? []), newEmptyRow()],
    }));
  };

  const removeRow = (index: number) => {
    setFormData((prev) => {
      const rows = prev.attendanceRows ?? [];
      if (rows.length <= 1) return prev;
      return { ...prev, attendanceRows: rows.filter((_, i) => i !== index) };
    });
  };

  const saveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...formData, additionalPRNs: prns }));
    alert("Draft saved.");
  };

  const resetAll = () => {
    if (!confirm("Reset all data?")) return;
    localStorage.removeItem(DRAFT_KEY);
    setFormData(initialData);
  };

  const validate = (): string[] => {
    const errors: string[] = [];
    if (!formData.examEvent.trim()) errors.push("Exam Event is required.");
    if (!formData.examCentreName.trim()) errors.push("Exam Centre Name is required.");
    if (!formData.courseCode.trim()) errors.push("Course Code is required.");
    if (!formData.attendanceCode.trim()) errors.push("Attendance Code is required.");
    if (!formData.dateOfExam.trim()) errors.push("Date of Exam is required.");
    if (!formData.timeFrom.trim() || !formData.timeTo.trim()) errors.push("Time From/To is required.");

    const rows = formData.attendanceRows ?? [];
    if (!rows.length) errors.push("At least one attendance row is required.");

    return errors;
  };

  const handleGenerate = () => {
    const errs = validate();
    if (errs.length) {
      alert("Please fix:\n\n- " + errs.join("\n- "));
      return;
    }

    onSubmit({ ...formData, additionalPRNs: prns });
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 bg-gray-50 rounded-xl shadow-sm border mb-10">
      {/* Top bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Attendance Sheet Generator</h1>
          <p className="text-gray-500">This Software Build By Uttam Hambarde</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetAll}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            <RotateCcw size={18} /> Reset
          </button>

          <button
            type="button"
            onClick={saveDraft}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition"
          >
            <Save size={18} /> Save Draft
          </button>

          <button
            type="button"
            onClick={() => onPreview({ ...formData, additionalPRNs: prns })}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
          >
            <Eye size={18} /> {isPreview ? "Back to Edit" : "Preview"}
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* LEFT */}
        <section className="space-y-6">
          {/* University */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">1. University Details</h2>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">University Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="w-full p-1 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">University Name</label>
                <input
                  type="text"
                  value={formData.universityName}
                  onChange={(e) => setField("universityName", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Regional Center</label>
                <input
                  type="text"
                  value={formData.regionalCenter}
                  onChange={(e) => setField("regionalCenter", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Exam */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">2. Exam Details</h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Exam Event</label>
                <input
                  type="text"
                  value={formData.examEvent}
                  onChange={(e) => setField("examEvent", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Exam Centre Name</label>
                <input
                  type="text"
                  value={formData.examCentreName}
                  onChange={(e) => setField("examCentreName", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Programme</label>
                <input
                  type="text"
                  value={formData.programme}
                  onChange={(e) => setField("programme", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
                <input
                  type="text"
                  value={formData.courseCode}
                  onChange={(e) => setField("courseCode", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Code</label>
                <input
                  type="text"
                  value={formData.attendanceCode}
                  onChange={(e) => setField("attendanceCode", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room No (Header)</label>
                <input
                  type="text"
                  value={formData.roomNumberHeader}
                  onChange={(e) => setField("roomNumberHeader", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Exam</label>
                <input
                  type="date"
                  value={formData.dateOfExam}
                  onChange={(e) => setField("dateOfExam", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time From</label>
                <input
                  type="text"
                  value={formData.timeFrom}
                  onChange={(e) => setField("timeFrom", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time To</label>
                <input
                  type="text"
                  value={formData.timeTo}
                  onChange={(e) => setField("timeTo", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT */}
        <section className="space-y-6">
          {/* Rows */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h2 className="text-lg font-semibold">3. Attendance Rows</h2>

              <button
                type="button"
                onClick={addRow}
                className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-sm font-medium"
              >
                <Plus size={16} /> Add Row
              </button>
            </div>

            <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
              {(formData.attendanceRows ?? [newEmptyRow()]).map((row, idx) => (
                <div key={idx} className="p-4 border rounded-lg relative bg-gray-50">
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="absolute top-2 right-2 text-red-500 hover:text-red-700 p-1"
                    title="Remove row"
                  >
                    <Trash2 size={16} />
                  </button>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Room No</label>
                      <input
                        type="text"
                        value={row.roomNo}
                        onChange={(e) => updateRow(idx, { roomNo: e.target.value })}
                        className="w-full p-1.5 border rounded text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Supervisor</label>
                      <input
                        type="text"
                        value={row.supervisorName}
                        onChange={(e) => updateRow(idx, { supervisorName: e.target.value })}
                        className="w-full p-1.5 border rounded text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Allotted</label>
                      <input
                        type="number"
                        value={row.allotted}
                        onChange={(e) => updateRow(idx, { allotted: e.target.value })}
                        className="w-full p-1.5 border rounded text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Absent</label>
                      <input
                        type="number"
                        value={row.absent}
                        onChange={(e) => updateRow(idx, { absent: e.target.value })}
                        className="w-full p-1.5 border rounded text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Additional</label>
                      <input
                        type="number"
                        value={row.additionalAllowed}
                        onChange={(e) => updateRow(idx, { additionalAllowed: e.target.value })}
                        className="w-full p-1.5 border rounded text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Total Present</label>
                      <input
                        type="number"
                        readOnly
                        value={row.totalPresent}
                        className="w-full p-1.5 border rounded text-sm bg-gray-100"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Absent Seat Numbers</label>
                      <textarea
                        value={row.absentSeatNumbers}
                        onChange={(e) => updateRow(idx, { absentSeatNumbers: e.target.value })}
                        className="w-full p-1.5 border rounded text-sm"
                        rows={2}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PRNs */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">4. Additional PRNs (10 boxes)</h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {prns.map((prn, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={prn}
                  onChange={(e) => {
                    const copy = [...prns];
                    copy[idx] = e.target.value;
                    setField("additionalPRNs", copy);
                  }}
                  placeholder={`PRN ${idx + 1}`}
                  className="w-full p-2 border rounded text-xs"
                />
              ))}
            </div>
          </div>

          {/* Signatures */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">5. Supervisor Names</h2>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Senior Supervisor</label>
                <input
                  type="text"
                  value={formData.seniorSupervisorName}
                  onChange={(e) => setField("seniorSupervisorName", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">External Supervisor</label>
                <input
                  type="text"
                  value={formData.externalSupervisorName}
                  onChange={(e) => setField("externalSupervisorName", e.target.value)}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Generate */}
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={handleGenerate}
          className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-bold shadow-md"
        >
          Generate Sheet
        </button>
      </div>
    </div>
  );
}