import { useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { ArrowLeft, Download, FileText, Printer } from "lucide-react";

import AttendanceForm from "./components/AttendanceForm";
import AttendanceSheet from "./components/AttendanceSheet";
import { initialData } from "./constants/initialData";
import type { AttendanceSheetData } from "./types";

function safeTitlePart(s: string) {
  return (s || "").trim().replace(/[^\w\-]+/g, "_").slice(0, 50);
}

export default function App() {
  const [data, setData] = useState<AttendanceSheetData>(initialData);
  const [view, setView] = useState<"form" | "preview">("form");
  const [rowsPerPage, setRowsPerPage] = useState<number>(8);

  const printRef = useRef<HTMLDivElement>(null);

  const documentTitle = useMemo(() => {
    const code = safeTitlePart(data.attendanceCode);
    const date = safeTitlePart(data.dateOfExam);
    return `Attendance_Sheet_${code}_${date}`;
  }, [data.attendanceCode, data.dateOfExam]);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle,
  });

  const handleFormSubmit = (formData: AttendanceSheetData) => {
    setData(formData);
    setView("preview");
  };

  const handlePreview = (formData: AttendanceSheetData) => {
    setData(formData);
    setView((v) => (v === "form" ? "preview" : "form"));
  };

  const downloadPDF = async () => {
    if (!printRef.current) return;

    try {
      // Har ek .print-sheet page ko select karein
      const pages = Array.from(printRef.current.querySelectorAll<HTMLElement>(".print-sheet"));
      if (!pages.length) return;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 10; // mm (CSS @page margin ke sath match karta hai)
      const targetWidth = pageWidth - margin * 2;
      const targetHeight = pageHeight - margin * 2;

      for (let i = 0; i < pages.length; i++) {
        const canvas = await html2canvas(pages[i], {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        });

        const imgData = canvas.toDataURL("image/png");

        // Printable area (targetWidth x targetHeight) mein image fit karein
        let imgWidth = targetWidth;
        let imgHeight = (canvas.height * imgWidth) / canvas.width;

        if (imgHeight > targetHeight) {
          imgHeight = targetHeight;
          imgWidth = (canvas.width * imgHeight) / canvas.height;
        }

        // Image ko center align karein margins ke beech
        const x = margin + (targetWidth - imgWidth) / 2;
        const y = margin + (targetHeight - imgHeight) / 2;

        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
      }

      pdf.save(`${documentTitle}.pdf`);
    } catch (error) {
      console.error("PDF generation failed", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20">
      {/* NAVIGATION BAR */}
      <nav className="no-print bg-indigo-900 text-white p-4 shadow-md mb-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1 rounded">
              <FileText className="text-indigo-900" size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">YCMOU Exam Attendance</h1>
          </div>

          {view === "preview" && (
            <div className="flex flex-wrap gap-2 items-center">
              <button
                onClick={() => setView("form")}
                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-700 hover:bg-indigo-600 rounded text-sm transition"
              >
                <ArrowLeft size={16} /> Edit Form
              </button>

              <label className="text-sm flex items-center gap-2 bg-indigo-700/40 px-3 py-1.5 rounded">
                Rows/Page:
                <select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  className="text-black text-sm rounded px-2 py-1"
                >
                  <option value={6}>6</option>
                  <option value={7}>7</option>
                  <option value={8}>8</option>
                  <option value={9}>9</option>
                  <option value={10}>10</option>
                </select>
              </label>

              <button
                onClick={handlePrint}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded text-sm transition font-semibold"
              >
                <Printer size={16} /> Print
              </button>

              <button
                onClick={downloadPDF}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-sm transition font-semibold"
              >
                <Download size={16} /> PDF
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="container mx-auto px-4">
        {view === "form" ? (
          <AttendanceForm
            initialData={data}
            onSubmit={handleFormSubmit}
            onPreview={handlePreview}
            isPreview={false}
          />
        ) : (
          <div className="flex flex-col items-center">
            <div className="no-print mb-4 text-sm text-gray-700 bg-yellow-100 p-2 rounded border border-yellow-200 max-w-3xl">
              Note: For best results, print using Chrome. If your browser asks, keep margins minimal.
            </div>

            {/* Main Sheet Container */}
            <AttendanceSheet ref={printRef} data={data} rowsPerPage={rowsPerPage} />
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="no-print fixed bottom-0 left-0 right-0 bg-white border-t p-3 text-center text-gray-500 text-sm">
        &copy; {new Date().getFullYear()} YCMOU Attendance Sheet Generator
      </footer>
    </div>
  );
}