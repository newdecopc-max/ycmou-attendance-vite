import type { AttendanceSheetData } from "../types";
export const initialData: AttendanceSheetData = {
  // University
  logoUrl: "",
  universityName: "YASHWANTRAO CHAVAN MAHARASHTRA OPEN UNIVERSITY, NASHIK",
  regionalCenter: "REGIONAL CENTER NANDED",

  // Exam Details
  examEvent: "JAN 2026",
  examCentreName: "Bahirji Smarak Mahavidyalaya, Basmath",
  programme: "",
  courseCode: "",

  attendanceCode: "8833A",
  roomNumberHeader: "",

  // HTML date input format: YYYY-MM-DD (blank default)
  dateOfExam: "",

  timeFrom: "2:30PM",
  timeTo: "05:30PM",

  // At least 1 row always present
  attendanceRows: [
    {
      roomNo: "",
      supervisorName: "",
      allotted: 0,
      absent: 0,
      present: 0,
      additionalAllowed: 0,
      totalPresent: 0,
      absentSeatNumbers: "",
    },
  ],

  // EXACT 10 boxes (2x5)
  additionalPRNs: Array.from({ length: 10 }, () => ""),

  // Signatures
  seniorSupervisorName: "",
  externalSupervisorName: "",
};