/** SAMPLE leaderboard entries — fictional students for the demo. */
export interface LeaderboardEntry {
  name: string;
  department: string;
  xp: number;
}

export const SAMPLE_LEADERBOARD: LeaderboardEntry[] = [
  { name: "Ananya Reddy", department: "CSE, 3rd year", xp: 860 },
  { name: "Rohan Mehta", department: "IT, 2nd year", xp: 740 },
  { name: "Sneha Iyer", department: "ECE, 4th year", xp: 620 },
  { name: "Arjun Nair", department: "CSE, 1st year", xp: 510 },
  { name: "Priya Sharma", department: "AI & DS, 2nd year", xp: 430 },
  { name: "Karthik Rao", department: "Mechanical, 3rd year", xp: 320 },
  { name: "Meera Joshi", department: "Civil, 2nd year", xp: 210 },
  { name: "Aditya Verma", department: "EEE, 1st year", xp: 120 },
];
