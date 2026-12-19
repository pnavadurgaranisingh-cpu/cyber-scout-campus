/** Generates SAMPLE files in the browser so students can try the tools without their own uploads. */
import { SAMPLE_COLLEGE_NAME } from "@/data/notices";

export interface SampleQr {
  label: string;
  note: string;
  content: string;
}

export const SAMPLE_QRS: SampleQr[] = [
  { label: "Scholarship portal", note: "Well-known official site", content: "https://scholarships.gov.in/" },
  { label: "Fest registration", note: "Unknown website", content: "https://techfest-register.in/campus2026" },
  { label: "“Free laptop” poster", note: "Shortened, hidden link", content: "http://bit.ly/free-laptop-claim" },
];

export async function createSampleQrFile(content: string): Promise<File> {
  const { toDataURL } = await import("qrcode");
  const dataUrl = await toDataURL(content, { width: 480, margin: 2 });
  const blob = await (await fetch(dataUrl)).blob();
  return new File([blob], "sample-qr.png", { type: "image/png" });
}

export interface SampleNotice {
  key: string;
  label: string;
  note: string;
  reference: string;
  date: string;
  subject: string;
  body: string[];
}

export const SAMPLE_NOTICE_FILES: SampleNotice[] = [
  {
    key: "genuine",
    label: "Exam timetable notice",
    note: "Matches the sample registry",
    reference: "CCIT/EXAM/2026/014",
    date: "01 December 2026",
    subject: "End Semester Examination Timetable December 2026",
    body: [
      "All students are informed that the end semester theory",
      "examinations will commence from 14 December 2026.",
      "Hall tickets will be issued through the student portal only.",
      "The detailed schedule is available on the college website.",
    ],
  },
  {
    key: "altered",
    label: "Altered fee notice",
    note: "Real ID, different content",
    reference: "CCIT/FEE/2026/008",
    date: "09 December 2026",
    subject: "Urgent Fine Payment through UPI for All Students",
    body: [
      "All students must pay a fine of Rs. 2500 within 24 hours",
      "to the UPI number given below to avoid cancellation of",
      "admission. Payment through the college portal is closed.",
      "Contact the undersigned on WhatsApp for the UPI details.",
    ],
  },
  {
    key: "unknown",
    label: "Unlisted holiday notice",
    note: "ID not in the registry",
    reference: "CCIT/GEN/2026/777",
    date: "12 December 2026",
    subject: "Sudden Holiday Declared for All Departments",
    body: [
      "It is informed that the college will remain closed from",
      "13 December 2026 to 20 December 2026 for all students.",
      "All examinations scheduled in this period are postponed.",
      "Further details will be shared on the class groups.",
    ],
  },
];

export async function createSampleNoticeFile(sample: SampleNotice): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = 1240;
  canvas.height = 1100;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#111111";
  context.textBaseline = "top";

  context.textAlign = "center";
  context.font = "bold 44px Arial, Helvetica, sans-serif";
  context.fillText(SAMPLE_COLLEGE_NAME, canvas.width / 2, 70);
  context.font = "26px Arial, Helvetica, sans-serif";
  context.fillText("Sample document for demonstration only", canvas.width / 2, 132);
  context.fillRect(90, 190, canvas.width - 180, 3);
  context.font = "bold 40px Arial, Helvetica, sans-serif";
  context.fillText("NOTICE", canvas.width / 2, 230);

  context.textAlign = "left";
  context.font = "30px Arial, Helvetica, sans-serif";
  context.fillText(`Ref. No: ${sample.reference}`, 100, 330);
  context.fillText(`Date: ${sample.date}`, 100, 384);
  context.font = "bold 32px Arial, Helvetica, sans-serif";
  context.fillText(`Subject: ${sample.subject}`, 100, 470);
  context.font = "30px Arial, Helvetica, sans-serif";
  sample.body.forEach((line, index) => context.fillText(line, 100, 570 + index * 52));
  context.fillText("Issued by the office concerned.", 100, 880);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not create the sample notice.");
  return new File([blob], `sample-notice-${sample.key}.png`, { type: "image/png" });
}
