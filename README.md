# Cyber Scout Campus

Build a modern, responsive and beginner-friendly cybersecurity awareness website called **CampusCyber – Smart Cybersecurity Platform for College Students**.

**Tagline:** Detect. Verify. Learn. Stay Protected.

### 1. Website Design
- Create a professional, modern cybersecurity-themed website.
- Use dark navy blue, white and cyan as the main colors.
- Use a clean dashboard layout with cards, icons, buttons and simple navigation.
- Make the website responsive for desktop, tablet and mobile.
- Use smooth animations and attractive hover effects.
- Keep the interface simple and easy for college students to understand.
- Use React, Tailwind CSS and reusable components.

### 2. Homepage
Create a homepage containing:
- CampusCyber logo with a shield icon.
- Navigation bar: Home, Features, CyberQuest, About, Login.
- Hero section with the heading "Stay Safe in the Digital Campus".
- Short description explaining how CampusCyber protects students from online scams and cyber threats.
- A prominent "Explore Security Tools" button.
- Five feature cards representing all the main modules.
- A section explaining why cybersecurity awareness is important.
- Footer with About Us, Contact and Privacy Policy.

### 3. Fake Internship & Placement Detector
Create a page where students can:
- Paste an internship or placement offer message.
- Enter the company name and website URL.
- Click an "Analyze Offer" button.
- Display a sample risk score from 0–100.
- Show warning indicators such as registration fees, suspicious links, unrealistic salary promises and unverified recruiter details.
- Display a result such as Low Risk, Medium Risk or High Risk.
- Provide safety recommendations.

### 4. Fake Scholarship Detector
Create a scholarship verification page where students can:
- Paste scholarship announcements or messages.
- Enter the scholarship name and application link.
- Click "Verify Scholarship".
- Display a risk score and possible warning signs.
- Identify suspicious application fees, fake eligibility claims and suspicious links.
- Show safety recommendations and official verification guidance.

### 5. College QR Code Safety Checker
Create a QR code security page where students can:
- Upload a QR code image.
- Display the extracted URL after scanning.
- Check whether the destination URL looks suspicious.
- Show the destination domain clearly before opening it.
- Display a safety result with a risk score.
- Provide warnings for unknown or suspicious destinations.

Include a preview step and do not automatically redirect students to scanned links.

### 6. Fake College Notice Detector
Create a college notice verification page where students can:
- Upload a college notice image or PDF.
- Extract text from the uploaded notice.
- Enter a notice ID or reference number.
- Compare the entered notice ID against sample official college notices.
- Display results such as Verified, Not Found or Needs Manual Verification.
- Show extracted notice title, date and important details.
- Explain why a notice could not be verified.

### 7. College Cybersecurity Challenge – CyberQuest
Create an interactive gamified cybersecurity learning section.

Include:
- Cybersecurity quizzes.
- Identify the Fake Internship challenge.
- Spot the Phishing Message challenge.
- Fake Scholarship Identification challenge.
- QR Code Safety challenge.
- Social Engineering challenge.

Add:
- XP points.
- Levels.
- Badges.
- Score tracking.
- Leaderboard with sample student names.
- A progress bar showing learning progress.

Make the challenges interactive with multiple-choice questions and instant feedback explaining the correct answers.

### 8. Student Dashboard
Create a dashboard displaying:
- Welcome message.
- Number of security checks performed.
- Number of suspicious items identified.
- CyberQuest XP points.
- Current level.
- Recent activity.
- Quick access to all five modules.

### 9. Login and Registration
Create simple login and registration pages with:
- Student name.
- Email address.
- Password.
- Login and Sign Up buttons.

### 10. Important Functionality
- All buttons should work.
- Forms should accept user input.
- Provide clear validation messages.
- Show loading indicators during analysis.
- Display results in attractive cards.
- Use sample data initially wherever backend integration is not available.
- Store demo user progress and challenge scores locally.
- Do not display fake verification results as real security checks.
- Clearly label demo results as sample results.
- Unknown links and notices must be marked as unverified rather than automatically classified as fraudulent.

### 11. Technology
Use:
- React.js for frontend.
- Tailwind CSS for styling.
- Lucide icons.
- Reusable React components.
- Local storage for demo progress and sample user data.

Organize the project cleanly so that a backend and database can be integrated later using Python Flask and PostgreSQL.

### Final Requirement
Generate a complete working frontend website with all five cybersecurity modules, homepage, student dashboard, login and registration pages, and CyberQuest.

Make it visually impressive but simple enough for a college project demonstration. Prioritize functionality, easy navigation, clean UI and a professional cybersecurity theme.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://cyber-scout-campus.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c53e2b9b-6c9a-5849-b347-01bfd1993c0d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
