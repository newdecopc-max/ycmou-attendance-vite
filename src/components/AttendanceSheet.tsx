import { forwardRef } from "react";
import type { AttendanceRow, AttendanceSheetData } from "../types";

type Props = {
  data: AttendanceSheetData;
  rowsPerPage?: number;
};

function toNumber(v: number | string | undefined | null) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatDateDDMMYYYY(value: string) {
  if (!value) return "";
  if (value.includes("/")) return value;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return value;
  const [, y, mm, dd] = m;
  return `${dd}/${mm}/${y}`;
}

function chunk<T>(arr: T[], size: number): T[][] {
  if (size <= 0) return [arr];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out.length ? out : [[]];
}

const AttendanceSheet = forwardRef<HTMLDivElement, Props>(({ data, rowsPerPage = 8 }, ref) => {
  const rows: AttendanceRow[] = data?.attendanceRows ?? [];
  const additionalPRNs = data?.additionalPRNs ?? [];

  const pages = chunk(rows, rowsPerPage);

  const totals = rows.reduce(
    (acc, r) => {
      const allotted = toNumber(r.allotted);
      const absent = toNumber(r.absent);
      const additional = toNumber(r.additionalAllowed);

      const present = Math.max(0, allotted - absent);
      const totalPresent = present + additional;

      acc.allotted += allotted;
      acc.absent += absent;
      acc.present += present;
      acc.additional += additional;
      acc.total += totalPresent;
      return acc;
    },
    { allotted: 0, absent: 0, present: 0, additional: 0, total: 0 }
  );

  const PRN_COLS = 5;
  const PRN_ROWS = 2;
  const prnRows = Array.from({ length: PRN_ROWS }, (_, r) =>
    additionalPRNs.slice(r * PRN_COLS, (r + 1) * PRN_COLS)
  );

  return (
    <div ref={ref} className="print-page">
      {pages.map((pageRows, pageIndex) => {
        const isLast = pageIndex === pages.length - 1;

        return (
          <div
            key={pageIndex}
            className={`print-sheet ${pageIndex > 0 ? "page-break" : ""}`}
          >
            {/* HEADER */}
            <div className="flex items-center justify-between mb-2">
              <div className="w-16 h-16 flex-shrink-0">
                {data.logoUrl ? (
                  <img src={data.logoUrl} alt="University Logo" className="w-full h-full object-contain" />
                ) : (
                  <div className="w-full h-full border border-dashed border-gray-400 flex items-center justify-center text-[8px]">
                    LOGO
                  </div>
                )}
              </div>

              <div className="flex-grow text-center px-4">
                <div className="text-[15px] font-extrabold uppercase tracking-tight leading-tight">
                  {data.universityName}
                </div>
                <div className="text-[14px] font-extrabold uppercase leading-tight">
                  {data.regionalCenter}
                </div>
              </div>

              <div className="w-16" />
            </div>

            <div className="border-t border-black my-2" />

            {/* META */}
            <div className="flex justify-between items-start text-[12px] mb-2">
              <div className="space-y-1">
                <div>
                  <span className="font-bold">Exam Event - </span>
                  <span className="font-bold">{data.examEvent}</span>
                </div>
                <div>
                  <span className="font-bold">Exam Centre : </span>
                  <span className="font-bold">{data.examCentreName}</span>
                </div>
                <div>
                  <span className="font-bold">Programme:- </span>
                  <span className="font-bold">{data.programme}</span>
                </div>
                <div>
                  <span className="font-bold">Course:- </span>
                  <span className="font-bold">{data.courseCode}</span>
                </div>
              </div>

              <div className="text-right space-y-1">
                <div className="font-extrabold text-[16px]">({data.attendanceCode})</div>
                <div className="font-extrabold text-[14px] uppercase">ATTENDANCE</div>

                <div>
                  <span className="font-bold">Room Number :- </span>
                  <span className="font-bold">{data.roomNumberHeader}</span>
                </div>
                <div>
                  <span className="font-bold">Date of Exam :- </span>
                  <span className="font-bold">{formatDateDDMMYYYY(data.dateOfExam)}</span>
                </div>
                <div>
                  <span className="font-bold">Time:- </span>
                  <span className="font-bold">
                    {data.timeFrom} TO {data.timeTo}
                  </span>
                </div>
              </div>
            </div>

            {/* NOTE */}
            <div className="border border-black px-2 py-1 text-center text-[10px] font-semibold italic">
              Staple this page at the first position followed by all pages of attendance of above subject and enclose in
              the answer bag.
            </div>

            {/* MAIN TABLE */}
            <table className="w-full border-collapse border border-black text-[11px] mt-2">
              <colgroup>
                <col style={{ width: "6%" }} />
                <col style={{ width: "20%" }} />
                <col style={{ width: "8%" }} />
                <col style={{ width: "8%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "10%" }} />
                <col style={{ width: "28%" }} />
              </colgroup>

              <thead>
                <tr>
                  <th className="border border-black px-1 py-1 font-bold">Room<br />No.<br />(1)</th>
                  <th className="border border-black px-1 py-1 font-bold">Supervisor Name/s<br />(1)</th>
                  <th className="border border-black px-1 py-1 font-bold">Cand.<br />Allotted<br />(2)</th>
                  <th className="border border-black px-1 py-1 font-bold">Cand.<br />Absent<br />(3)</th>
                  <th className="border border-black px-1 py-1 font-bold">Cand.<br />Present<br />(4)=2-3</th>
                  <th className="border border-black px-1 py-1 font-bold">Additional<br />Allowed<br />(5)</th>
                  <th className="border border-black px-1 py-1 font-bold">Total<br />Present<br />(6)=4+5</th>
                  <th className="border border-black px-1 py-1 font-bold">Seat Numbers. of<br />Absent Cand.<br />(7)</th>
                </tr>
              </thead>

              <tbody>
                {pageRows.map((r, idx) => {
                  const allotted = toNumber(r.allotted);
                  const absent = toNumber(r.absent);
                  const additional = toNumber(r.additionalAllowed);
                  const present = Math.max(0, allotted - absent);
                  const totalPresent = present + additional;

                  return (
                    <tr key={idx} className="h-24">
                      <td className="border border-black text-center font-bold px-1">{r.roomNo}</td>
                      <td className="border border-black text-center font-bold px-1">{r.supervisorName}</td>
                      <td className="border border-black text-center font-bold px-1">{allotted || ""}</td>
                      <td className="border border-black text-center font-bold px-1">{absent || ""}</td>
                      <td className="border border-black text-center font-bold px-1">{present || ""}</td>
                      <td className="border border-black text-center font-bold px-1">{additional || ""}</td>
                      <td className="border border-black text-center font-bold px-1">{totalPresent || ""}</td>
                      <td className="border border-black p-1 align-top text-[11px] leading-tight whitespace-pre-wrap break-words">
                        {r.absentSeatNumbers}
                      </td>
                    </tr>
                  );
                })}

                {isLast && (
                  <tr className="h-8 font-bold">
                    <td colSpan={2} className="border border-black text-center uppercase">
                      TOTAL
                    </td>
                    <td className="border border-black text-center">{totals.allotted}</td>
                    <td className="border border-black text-center">{totals.absent}</td>
                    <td className="border border-black text-center">{totals.present}</td>
                    <td className="border border-black text-center">{totals.additional}</td>
                    <td className="border border-black text-center">{totals.total}</td>
                    <td className="border border-black" />
                  </tr>
                )}
              </tbody>
            </table>

            {/* LAST PAGE BOTTOM SECTION */}
            {isLast && (
              <div className="mt-4 pt-4">
                <div className="text-center font-bold text-[11px]">
                  PRN of Additional Candidates allowed with the Permission of YCMOU Authority
                </div>

                <div className="border border-black mt-2">
                  {prnRows.map((row, rIdx) => (
                    <div key={rIdx} className="flex border-b border-black last:border-b-0 h-[10mm]">
                      {Array.from({ length: PRN_COLS }).map((_, cIdx) => (
                        <div
                          key={cIdx}
                          className="flex-1 border-r border-black last:border-r-0 flex items-center justify-center text-[11px] font-semibold"
                        >
                          {row[cIdx] || ""}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="flex justify-between mt-10 px-4">
                  <div className="text-center w-1/2">
                    <div className="h-[22mm]" />
                    <div className="font-bold text-[11px]">Name and Sign. Of Senior Supervisor</div>
                    <div className="font-bold mt-1 text-[11px]">{data.seniorSupervisorName}</div>
                  </div>

                  <div className="text-center w-1/2">
                    <div className="h-[22mm]" />
                    <div className="font-bold text-[11px]">Name and Sign of External Supervisor</div>
                    <div className="font-bold mt-1 text-[11px]">{data.externalSupervisorName}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
});

AttendanceSheet.displayName = "AttendanceSheet";
export default AttendanceSheet;