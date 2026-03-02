export type AttendanceRow = {
  roomNo: string;
  supervisorName: string;

  allotted: number | string;
  absent: number | string;

  present: number;

  additionalAllowed: number | string;

  totalPresent: number;

  absentSeatNumbers: string;
};

export type AttendanceSheetData = {
  // University
  logoUrl: string;
  universityName: string;
  regionalCenter: string;

  // Exam details
  examEvent: string;
  examCentreName: string;
  programme: string;
  courseCode: string;

  attendanceCode: string;

  roomNumberHeader: string;

  // form input type="date" -> YYYY-MM-DD
  dateOfExam: string;

  timeFrom: string;
  timeTo: string;

  // main table
  attendanceRows: AttendanceRow[];

  // 2 x 5 grid
  additionalPRNs: string[];

  // signatures
  seniorSupervisorName: string;
  externalSupervisorName: string;
};