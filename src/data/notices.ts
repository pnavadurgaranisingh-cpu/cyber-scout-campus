/**
 * SAMPLE official notice registry for the demo college
 * "CampusCyber Institute of Technology". Replace with a backend lookup later
 * (see docs/BACKEND_INTEGRATION.md).
 */
export interface OfficialNotice {
  id: string;
  title: string;
  /** ISO date, yyyy-mm-dd */
  date: string;
  department: string;
  summary: string;
}

export const SAMPLE_COLLEGE_NAME = "CampusCyber Institute of Technology";

export const SAMPLE_NOTICES: OfficialNotice[] = [
  {
    id: "CCIT/EXAM/2026/014",
    title: "End Semester Examination Timetable December 2026",
    date: "2026-12-01",
    department: "Controller of Examinations",
    summary: "Theory examinations begin on 14 December 2026. Hall tickets are issued through the student portal only.",
  },
  {
    id: "CCIT/ACAD/2026/031",
    title: "Revised Academic Calendar for Even Semester 2026-27",
    date: "2026-11-18",
    department: "Dean Academics",
    summary: "Even semester classes commence on 4 January 2027. Course registration closes on 28 December 2026.",
  },
  {
    id: "CCIT/FEE/2026/008",
    title: "Semester Fee Payment Schedule and Official Payment Portal",
    date: "2026-11-25",
    department: "Accounts Office",
    summary: "Fees are accepted only through the college payment portal. The college never collects fees through personal UPI IDs.",
  },
  {
    id: "CCIT/TPC/2026/022",
    title: "Campus Placement Drive Registration for Final Year Students",
    date: "2026-12-05",
    department: "Training and Placement Cell",
    summary: "Registration is free and is done through the placement cell portal. No company charges a registration fee.",
  },
  {
    id: "CCIT/SCH/2026/005",
    title: "Merit Cum Means Scholarship Application Guidelines",
    date: "2026-10-30",
    department: "Scholarship Cell",
    summary: "Applications are submitted on the National Scholarship Portal and verified by the scholarship cell.",
  },
  {
    id: "CCIT/HOL/2026/019",
    title: "Winter Vacation and Hostel Closure Dates",
    date: "2026-12-10",
    department: "Registrar Office",
    summary: "Winter vacation runs from 24 December 2026 to 3 January 2027. Hostels remain open for registered students.",
  },
];
