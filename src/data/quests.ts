/** CyberQuest content. Each challenge is a set of multiple-choice questions with an explanation. */
export interface Question {
  id: string;
  /** Optional message, offer or scenario shown above the question. */
  scenario?: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Challenge {
  id: string;
  title: string;
  tagline: string;
  icon: "brain" | "briefcase" | "fish" | "graduation" | "qr" | "users";
  difficulty: "Beginner" | "Intermediate";
  questions: Question[];
}

export const CHALLENGES: Challenge[] = [
  {
    id: "basics",
    title: "Cybersecurity Basics Quiz",
    tagline: "Passwords, updates and everyday safe habits.",
    icon: "brain",
    difficulty: "Beginner",
    questions: [
      {
        id: "b1",
        prompt: "Which of these is the strongest password?",
        options: ["Rahul@2005", "password123", "Mango-River-Cycle-47!", "qwertyuiop"],
        answer: 2,
        explanation: "A long passphrase of unrelated words with numbers and symbols is far harder to guess than a name with a birth year or a keyboard pattern.",
      },
      {
        id: "b2",
        prompt: "What does two-factor authentication (2FA) add to your account?",
        options: [
          "A second password you must remember",
          "A second proof, such as a code on your phone, on top of your password",
          "Faster login on campus Wi-Fi",
          "Automatic backup of your files",
        ],
        answer: 1,
        explanation: "2FA asks for something you have (a code or app approval) as well as something you know, so a stolen password alone is not enough.",
      },
      {
        id: "b3",
        scenario: "You are in the college canteen and see an open Wi-Fi network called “Campus_Free_WiFi_Fast”.",
        prompt: "What is the safest choice?",
        options: [
          "Connect and log in to your bank app quickly",
          "Connect only if the signal is strong",
          "Use the official campus network, or mobile data for anything sensitive",
          "Share the network with friends so everyone saves data",
        ],
        answer: 2,
        explanation: "Anyone can create a hotspot with an official-sounding name. Use the network your college actually publishes, and avoid sensitive logins on unknown Wi-Fi.",
      },
      {
        id: "b4",
        prompt: "Why should you install software updates promptly?",
        options: [
          "They mostly change the colours of the app",
          "They often fix security holes that attackers already know about",
          "They make the battery last longer",
          "They are only needed on laptops, not phones",
        ],
        answer: 1,
        explanation: "Updates patch known vulnerabilities. Delaying them leaves a door open that attackers actively look for.",
      },
      {
        id: "b5",
        prompt: "You used the same password on a gaming site that was hacked. What should you do first?",
        options: [
          "Nothing — the gaming account is not important",
          "Change that password everywhere it was reused, starting with email",
          "Delete the game",
          "Post about it on social media",
        ],
        answer: 1,
        explanation: "Attackers try leaked passwords on email, banking and college portals. Change reused passwords immediately, and use a unique one for each account.",
      },
    ],
  },
  {
    id: "internship",
    title: "Identify the Fake Internship",
    tagline: "Read the offer. Is it a real opportunity or a trap?",
    icon: "briefcase",
    difficulty: "Beginner",
    questions: [
      {
        id: "i1",
        scenario: "“Congratulations! You are selected for a Data Analyst Internship at TechNova. Stipend ₹35,000/month. Pay ₹1,499 registration fee today to confirm your seat.”",
        prompt: "What is the biggest red flag?",
        options: [
          "The stipend is paid monthly",
          "It mentions a job title",
          "You must pay a fee to confirm the seat",
          "It starts with “Congratulations”",
        ],
        answer: 2,
        explanation: "Real employers pay interns; they do not charge them. Any fee to register, train or confirm an offer is a strong sign of a scam.",
      },
      {
        id: "i2",
        scenario: "A recruiter emails you from hr.infosys.careers@gmail.com with an offer letter attached.",
        prompt: "Why should you be careful?",
        options: [
          "Large companies send offers from their own domain, not a free Gmail address",
          "Offer letters are never sent by email",
          "Gmail cannot send attachments",
          "There is nothing to worry about",
        ],
        answer: 0,
        explanation: "The company name in front of @gmail.com proves nothing. Genuine recruiters use the company's own email domain.",
      },
      {
        id: "i3",
        scenario: "“Work from home, 2 hours a day, earn ₹5,000 daily. No interview. Limited seats — join our Telegram group now.”",
        prompt: "How many warning signs does this message contain?",
        options: ["None", "One", "Two", "Three or more"],
        answer: 3,
        explanation: "Unrealistic pay, no interview, pressure through limited seats and contact only through a chat app are all classic warning signs.",
      },
      {
        id: "i4",
        prompt: "What is the best way to verify an internship offer?",
        options: [
          "Reply and ask the sender if it is genuine",
          "Check the company's official careers page and ask your placement cell",
          "Search for the recruiter's name on Instagram",
          "Pay a small amount first to test them",
        ],
        answer: 1,
        explanation: "Use sources the sender does not control: the official careers page and your Training & Placement Cell.",
      },
      {
        id: "i5",
        scenario: "After selecting you, an “HR executive” asks for your Aadhaar photo, bank account number and the OTP you just received “for payroll setup”.",
        prompt: "What should you do?",
        options: [
          "Send everything so the stipend is not delayed",
          "Send only the OTP",
          "Refuse to share the OTP and verify the company before sharing any documents",
          "Send the details from a friend's phone",
        ],
        answer: 2,
        explanation: "An OTP authorises a transaction or login — no employer ever needs it. Share identity documents only after the employer is verified.",
      },
    ],
  },
  {
    id: "phishing",
    title: "Spot the Phishing Message",
    tagline: "Fake emails and texts try to steal your login.",
    icon: "fish",
    difficulty: "Beginner",
    questions: [
      {
        id: "p1",
        scenario: "From: College IT Helpdesk <it-support@campus-helpdesk.xyz>\n“Your student email will be deactivated in 2 hours. Verify your password here to keep access.”",
        prompt: "Which detail most strongly suggests phishing?",
        options: [
          "It mentions the IT helpdesk",
          "The sender's address is not the college's own domain and it creates panic",
          "It is written in English",
          "It talks about email",
        ],
        answer: 1,
        explanation: "A look-alike sender domain plus an urgent threat is the standard phishing recipe. Your college IT team will not ask you to confirm a password by link.",
      },
      {
        id: "p2",
        prompt: "A link shows the text “www.sbi.co.in” but you are not sure where it leads. What should you do?",
        options: [
          "Click it — the text looks correct",
          "Hover or long-press to preview the real address before opening",
          "Forward it to friends to check",
          "Reply asking for the password page",
        ],
        answer: 1,
        explanation: "The visible text of a link can say anything. Preview the real destination, or type the address yourself.",
      },
      {
        id: "p3",
        scenario: "SMS: “Your KYC has expired. Your account will be blocked today. Update now: bit.ly/kyc-upd8”",
        prompt: "What makes this suspicious?",
        options: [
          "It was sent by SMS",
          "It uses a shortened link, a threat and a same-day deadline",
          "It mentions KYC",
          "Nothing, banks send this regularly",
        ],
        answer: 1,
        explanation: "Shortened links hide the destination and the threat rushes you. Banks ask you to visit a branch or use their official app instead.",
      },
      {
        id: "p4",
        prompt: "Which address is most likely to be a look-alike of a real site?",
        options: ["amazon.in", "arnazon-offers.in", "flipkart.com", "irctc.co.in"],
        answer: 1,
        explanation: "“rn” looks like “m” at a glance. Attackers register names that look right until you read them letter by letter.",
      },
      {
        id: "p5",
        prompt: "You entered your college portal password on a fake page by mistake. What is the first thing to do?",
        options: [
          "Wait and see if anything happens",
          "Change the password immediately and inform the IT helpdesk",
          "Clear your browser history",
          "Switch off your phone for a day",
        ],
        answer: 1,
        explanation: "Changing the password quickly cuts off the attacker, and telling IT lets them watch for misuse and warn other students.",
      },
    ],
  },
  {
    id: "scholarship",
    title: "Fake Scholarship Identification",
    tagline: "Free money messages that cost you money.",
    icon: "graduation",
    difficulty: "Beginner",
    questions: [
      {
        id: "s1",
        scenario: "“PM Student Scholarship 2026: ₹75,000 for all students. No documents needed. Pay ₹299 processing fee to receive the amount.”",
        prompt: "What should make you doubt this message?",
        options: [
          "It offers money to every student, needs no documents and charges a fee",
          "It mentions a year",
          "It gives a specific amount",
          "Scholarships are never for students",
        ],
        answer: 0,
        explanation: "Real scholarships have eligibility rules and required documents, and they never charge a fee to release money.",
      },
      {
        id: "s2",
        prompt: "Where should you check whether an Indian government scholarship is real?",
        options: [
          "The link inside the WhatsApp forward",
          "The National Scholarship Portal (scholarships.gov.in) or the ministry's official site",
          "A YouTube video about it",
          "A Telegram channel for scholarships",
        ],
        answer: 1,
        explanation: "Go to the official portal yourself rather than through a forwarded link. Official government sites end in .gov.in or .nic.in.",
      },
      {
        id: "s3",
        scenario: "A scholarship form opens at “nsp-gov-scholarship.apply-now.xyz”.",
        prompt: "Is this likely to be the official portal?",
        options: [
          "Yes, it contains “nsp” and “gov”",
          "No, the real site name is “apply-now.xyz” — the official words are only decoration",
          "Yes, any site with “scholarship” in the name is official",
          "It is impossible to tell",
        ],
        answer: 1,
        explanation: "Read an address from the right: the part just before the final ending is the real owner. Here that is apply-now.xyz, not a government site.",
      },
      {
        id: "s4",
        scenario: "A caller says your scholarship of ₹50,000 is approved and asks for the OTP sent to your phone to “credit the amount”.",
        prompt: "What is the correct response?",
        options: [
          "Share the OTP so the money arrives",
          "Share only half of the OTP",
          "Do not share it — an OTP is used to take money out, never to receive it",
          "Ask them to call your parents instead",
        ],
        answer: 2,
        explanation: "Nobody needs your OTP to send you money. Sharing it lets the caller approve a payment from your account.",
      },
      {
        id: "s5",
        prompt: "You never applied, but a message says you “won” a scholarship. What is the most sensible view?",
        options: [
          "Lucky day — claim it fast",
          "It is probably a mistake in your favour",
          "You cannot win something you did not apply for; treat it as unverified",
          "It must be from your college",
        ],
        answer: 2,
        explanation: "Unexpected winnings are a common hook. Treat the message as unverified and check with your scholarship cell.",
      },
    ],
  },
  {
    id: "qr",
    title: "QR Code Safety",
    tagline: "A QR code is a link you cannot read. Check before you scan.",
    icon: "qr",
    difficulty: "Intermediate",
    questions: [
      {
        id: "q1",
        prompt: "Why can QR codes be risky?",
        options: [
          "They drain your phone battery",
          "You cannot see where they lead until you scan them",
          "They only work on old phones",
          "They always contain viruses",
        ],
        answer: 1,
        explanation: "A QR code hides its destination. The safe habit is to preview the address before opening it.",
      },
      {
        id: "q2",
        scenario: "A sticker with a QR code is pasted over the original code on the canteen payment counter.",
        prompt: "What should you do?",
        options: [
          "Scan it — stickers are normal",
          "Ask the staff to confirm the correct code and check the payee name before paying",
          "Pay a small amount to test",
          "Scan it twice to be sure",
        ],
        answer: 1,
        explanation: "Pasting a new sticker over a genuine code is a known trick. Always confirm the payee name shown in your payment app.",
      },
      {
        id: "q3",
        scenario: "Someone buying your old textbook online says: “Scan this QR code to receive ₹800.”",
        prompt: "What is true?",
        options: [
          "Scanning a QR code is how you receive money",
          "You never need to scan a code or enter a PIN to receive money",
          "It is safe if the amount is small",
          "It is safe if they send a screenshot first",
        ],
        answer: 1,
        explanation: "Scanning a code and entering your UPI PIN always sends money. To receive, you only share your UPI ID or number.",
      },
      {
        id: "q4",
        scenario: "You scan a poster for a “college fest registration” and your phone shows: http://192.168.4.20/login",
        prompt: "What should you notice?",
        options: [
          "The address is short, so it is fine",
          "It is a number address without https, not the college's website",
          "It says login, so it is official",
          "Nothing unusual",
        ],
        answer: 1,
        explanation: "A raw number address with no secure connection is not how an official college page looks. Do not log in there.",
      },
      {
        id: "q5",
        prompt: "Which habit makes QR scanning safer?",
        options: [
          "Turning on “open links automatically”",
          "Using a scanner that shows the full link and waiting before you open it",
          "Scanning quickly so the page loads faster",
          "Only scanning codes at night",
        ],
        answer: 1,
        explanation: "A preview step gives you a chance to read the domain. Automatic opening removes that safety check.",
      },
    ],
  },
  {
    id: "social",
    title: "Social Engineering Challenge",
    tagline: "When the attacker targets you instead of your device.",
    icon: "users",
    difficulty: "Intermediate",
    questions: [
      {
        id: "e1",
        prompt: "What is social engineering?",
        options: [
          "Building social media apps",
          "Tricking people into giving access or information",
          "A type of antivirus software",
          "Designing college networks",
        ],
        answer: 1,
        explanation: "Social engineering manipulates trust, fear or helpfulness to get people to hand over what a hacker cannot easily steal.",
      },
      {
        id: "e2",
        scenario: "A caller says: “I am from the exam cell. Your hall ticket has an error. Tell me your portal password and I will fix it now.”",
        prompt: "What is the best response?",
        options: [
          "Give the password — exams are near",
          "Decline, hang up, and contact the exam cell through the official number",
          "Give an old password",
          "Ask them to send a selfie",
        ],
        answer: 1,
        explanation: "Staff never need your password. Ending the call and contacting the office yourself defeats the impersonation.",
      },
      {
        id: "e3",
        scenario: "A classmate's WhatsApp account messages you: “Urgent! Stuck at the hospital, send ₹3,000 now, will return tonight. Don't call, phone is on silent.”",
        prompt: "What should you do first?",
        options: [
          "Send the money immediately",
          "Call your classmate on their known number or ask someone who is with them",
          "Ask for their UPI ID",
          "Send half the amount",
        ],
        answer: 1,
        explanation: "Hijacked accounts are used for urgent money requests. “Don't call” is the giveaway — verify through another channel.",
      },
      {
        id: "e4",
        prompt: "You find a pen drive labelled “Semester Results” in the library. What is the safest action?",
        options: [
          "Plug it into a lab computer to find the owner",
          "Plug it into your own laptop",
          "Hand it to the library or IT staff without plugging it in",
          "Take it home",
        ],
        answer: 2,
        explanation: "Dropped drives with tempting labels are a known attack. Unknown devices can install malware the moment they are connected.",
      },
      {
        id: "e5",
        prompt: "Which feeling do social engineers most often try to create?",
        options: ["Boredom", "Urgency or fear", "Hunger", "Calm"],
        answer: 1,
        explanation: "Pressure stops careful thinking. When a message makes you rush, that is the moment to slow down and verify.",
      },
    ],
  },
];

export function getChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((challenge) => challenge.id === id);
}
