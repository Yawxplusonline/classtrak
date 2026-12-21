# ClassTraK — Product Requirements Document (PRD)

**Product Name:** ClassTraK  
**Tagline:** *Track Your Class. Track Your CA. Track Your Success.*  
**Designed & Built By:** PrimeSource Technologies  
**Target Market:** Universities in Ghana (Android-first, low data, low-end phones, iOS supported)  
**Architecture:** Flutter (Clean Architecture + Riverpod) + Firebase/Supabase Backend (Auth, Firestore/Postgres, Storage, FCM Push Notifications)

---

## 1. Overview & Problem Statement
### Problems Solved
- **Fake Attendance:** Students signing for absent friends or scanning shared QR codes outside lecture halls.
- **Manual CA Errors:** Spreadsheet/paper errors in Continuous Assessment (CA) calculations.
- **Late Assignments & No CA Warning:** Students unaware of failing CA or upcoming deadlines until it is too late.
- **Fragmented Timetable & Communication:** No single source of truth for timetable updates, resources, and official broadcasts.

### Solution
One unified mobile platform combining:
- **GPS + Rotating 3-Second QR Attendance** with DeviceID lock & anti-screenshot/spoof detection.
- **Live CA Calculator (Out of 40)** with customizable components.
- **Quizzes, Assignments & Mid-Sem** with instant objective auto-marking and -2/day late penalty.
- **Smart Timetable** with Today/Now/Next and automated 15-min/start/end notifications.
- **Offline-Ready Resources & Role-Scoped Broadcasts**.
- **Strict 1-to-1 Role-Based Chat**.

---

## 2. Organizational Hierarchy
`Dean of Faculty` → `HOD` → `Department Admin / Secretary` → `Lecturer` → `Course Rep / Assistant Course Rep` → `Class Executives` → `Student`

- **Dean of Faculty:** Oversees the entire Faculty, views faculty totals & department rankings, approves HODs, broadcasts to Faculty.
- **HOD:** Oversees the entire Department, final-approves Lecturers, Course Reps, and Timetables, broadcasts to Department.
- **Department Admin / Secretary:** Exact title everywhere. Manages day-to-day operations: adds programmes, classes, lecturers, students; uploads timetable; broadcasts on behalf of HOD. **CANNOT change CA.**
- **Lecturer:** Manages only classes they teach. Views auto-calculated totals (Total Students, Male, Female). Starts QR attendance, manages CA, quizzes, resources, flagged attendance, and confirms Course Rep / Assistant Course Rep.
- **Course Rep / Assistant Course Rep:** Uploads timetable, confirms Class Executives (EC, Gnatoc Rep, Treasurer, Organizer, PRO, Wocom, Sports / Games Rep), and acts as the communication bridge to Lecturers/HOD/Admin.
- **Class Executives & Ordinary Students:** Access student features, CA, attendance, timetable, resources, and role-scoped 1-to-1 chat.

---

## 3. Authentication & Login Rules (CRITICAL)
### Strictly 5 Login Roles ONLY
1. `Student`
2. `Lecturer`
3. `Dean of Faculty`
4. `HOD`
5. `Department Admin / Secretary`

> **CRITICAL:** There is **NO** EC login, **NO** Course Rep login, and **NO** Wocom/Treasurer/PRO login. All executive roles (`Course Rep`, `Assistant Course Rep`, `EC`, `Gnatoc Rep`, `Treasurer`, `Organizer`, `PRO`, `Wocom`, `Sports / Games Rep`) are **Profile Roles** inside the `Student` login.

### Credentials & Security
- **Student Login:** `Index Number` + `4-character Alphanumeric PIN` (e.g., `K7M2`, `S123`).
- **Lecturer / Dean / HOD / Department Admin Login:** `Phone Number` + `4-character Alphanumeric PIN` (e.g., `M7K2`, `L123`).
- **One Phone = One Account:** DeviceID bound on login. Logging in on a second phone automatically invalidates/logs out the first phone.
- **PIN Storage:** Hashed (SHA-256 + salt) before storage/comparison.

### Profile Setup (Selection Only)
- **Student:**
  - Step 1: Profile Picture, Phone, Index Number (locked/cannot change).
  - Step 2: Programme (`ITE`, `BSc IT`, `BSc CS`, `B.Ed`), Level (`100`, `200`, `300`, `400`), Class (`A`, `B`, `C`, `D`, `E`, `F`) → e.g. `ITE / Level 100 / E Class`.
  - Step 3: Profile Role (Dropdown ONLY): `Ordinary Student`, `Course Rep`, `Assistant Course Rep`, `EC`, `Gnatoc Rep`, `Treasurer`, `Organizer`, `PRO`, `Wocom`, `Sports / Games Rep`. Displays badge e.g. `EC - E Class`.
- **Lecturer:** Picture, Phone, Programme (Multi-select), Classes (Multi-select Level + Class + Course). Auto-totals Students / Male / Female.
- **Dean of Faculty:** Picture, Phone, Faculty (Dropdown), Departments (Multi-select).
- **HOD:** Picture, Phone, Faculty, Department, Programmes.
- **Department Admin / Secretary:** Picture, Phone, Faculty, Department, Role = `Department Admin / Secretary` (Fixed).

---

## 4. Approval Workflows (STRICT)
- **Hierarchy:** `School Admin` → `Dean` → `HOD` → `Department Admin / Secretary`.
- **Lecturer & Student:** Department Admin / Secretary checks Lecturer/Student; HOD gives final approval for Lecturer.
- **Course Rep & Assistant Course Rep:**
  - `Student requests` → `Lecturer Approve` → `HOD Final Approve` → `Badge Granted`.
  - Lecturer confirms **ONLY** Course Rep and Assistant Course Rep.
- **Class Executives (EC, Gnatoc Rep, Treasurer, Organizer, PRO, Wocom, Sports / Games Rep):**
  - `Student requests` → **ONLY Course Rep Approves** → `Badge Granted`.
  - Lecturer and HOD can **ONLY VIEW** Class Executives; they **DO NOT** approve them.

---

## 5. GPS + Rotating QR Attendance
- **Lecturer Start:** GPS must be INSIDE lecture hall radius (50–100m), otherwise QR will not start.
- **Rotating QR:** Refreshes every **3 seconds** with signed token: `ClassID + Timestamp + LecturerID + HallID`. Expired tokens are rejected.
- **Student Scan:** GPS must be INSIDE the same hall radius, otherwise rejected.
- **Anti-Cheat:**
  - One Phone = One Student (DeviceID lock). Cannot scan twice; cannot use 2 phones.
  - Screenshot & Screen Recording **BLOCKED** on QR screen (`FLAG_SECURE` on Android).
  - GPS Spoof / Mock Location detection → Automatically flagged.
- **Flagged Dashboard:** Shows Picture, Name, Index, Phone, Class, Programme, Reason (`Double Scan` / `Outside Hall` / `Screenshot` / `GPS Spoof`), Exact GPS + Area Name, Timestamp. Lecturer can `Accept` / `Reject` / `Block`.
- **CA Calculation:** `Attendance CA = (Attended / Total) × Max`. Exportable to PDF / Excel / CSV / Word.

---

## 6. Continuous Assessment (CA) — Total 40
- **Default Components (100 Raw):** Attendance (20) + Quiz (20) + Assignment (20) + Mid-Sem (20) + Contribution (20) = 100.
- **Formula:** `Final CA = (Obtained / Possible) × 40`.
- **Flexibility:** Lecturer can add, edit, or remove components (e.g., Group Project, Presentation, Lab) with instant auto-recalculation to 40.
- **Visibility:** Live CA visible to Student, Lecturer, HOD, Dean. Department Admin / Secretary **cannot** modify CA. Exportable to PDF / Excel / CSV / Word.

---

## 7. Quiz, Assignment & Mid-Sem
- **Creation:** Lecturer creates Objective, True/False, Short Answer, Fill-in-the-blanks with Answer Key, Time Limit, Deadline, and Total Marks.
- **Auto-Marking:** Objective & True/False auto-marked immediately upon submission and added to CA.
- **Written Submissions:** Upload PDF / Word / Photo → Lecturer rubric / AI-assisted grading, lecturer approves final score.
- **Late Penalty:** Automatic `-2 marks/day` deduction for late submissions.

---

## 8. Timetable
- **Upload:** ONLY `Course Rep` and `Assistant Course Rep` (or Dept Admin) can upload (Photo / PDF / Excel).
- **Auto-Arrange:** Maps `Course → Lecturer`, `Class → Students`, `Time → Day/Start/End/Hall`.
- **Approval:** Lecturer confirms → HOD approves → Goes Live.
- **Notifications:** 15 mins before, Starting, Ending, Next Class, and instant notification on any timetable change.

---

## 9. Resources & Broadcast
- **Resources:** Lecturer uploads Notes, Slides, Past Questions, Videos, PDFs organized by `Course → Week → Topic`. Students can download for offline access.
- **Broadcast:**
  - Lecturer → His classes
  - HOD → Department
  - Dean → Faculty
  - Department Admin / Secretary → On behalf of HOD
  - Delivered via In-App + Push Notifications.

---

## 10. 1-to-1 Chat & Permission Matrix (ENFORCED IN UI & BACKEND)
- **1-to-1 Only:** No group chats. Supports Text, Voice, Photo, File, Report, Block, Mute. Shows Profile Role badge.
- **Privacy:** Lecturer cannot see student-to-student chats. Admin sees reported chats only.
- **Permission Matrix (Based on Profile Role):**
  - `Student → Student (Same Class / Same Dept)`: **YES**
  - `Course Rep / Assistant Course Rep → Lecturer`: **YES**
  - `Course Rep / Assistant Course Rep → HOD / Admin`: **YES**
  - `EC / Gnatoc / Treasurer / Organizer / PRO / Wocom / Sports → Lecturer`: **NO (BLOCKED)**
  - `EC → HOD / Dean`: **NO (BLOCKED — must go via Course Rep)**
  - `Ordinary Student → Lecturer`: **NO** (unless Lecturer starts first)
  - `Lecturer → ANY Student / Executive / Lecturer`: **YES**
  - `EC → Assistant / EC / Other Executives (Same Dept ONLY)`: **YES**
  - `HOD → Dean / Admin / Lecturer / Course Rep`: **YES**
  - `Dean → HOD / Admin`: **YES**
  - `Admin → HOD / Lecturer / Course Rep`: **YES**
- **Blocked Message:** When EC (or other non-Rep executive) tries to message Lecturer/HOD/Dean:
  > *"Only Course Rep and Assistant Course Rep can message lecturers. Please send via your Course Rep."*
- **Reply Exception:** EC can **reply** if Lecturer messages them first, but cannot **initiate** the chat.

---

## 11. Dashboards (5 Separate, Never Mixed)
1. **Dean of Faculty Dashboard:** Faculty totals, Department rankings, Broadcast to Faculty, Approve HODs.
2. **HOD Dashboard:** Department totals, Approve Lecturers / Course Reps / Timetable, Broadcast to Department.
3. **Department Admin / Secretary Dashboard:** Pending Approvals, Add Student / Lecturer / Programme / Class, Upload Timetable, Broadcast for HOD, **NO CA edit access**.
4. **Lecturer Dashboard:** Totals (Students/Male/Female), Today's classes, Start QR, My Students (Picture/Name/Index/Phone/Class/Role/Attendance/CA), CA Sheet, Quizzes, Resources, Chats, Download, Flagged Attendance, Search/Filter.
5. **Student Dashboard:** Profile & Role Badge, Live CA / 40, Scan QR, Timetable (Now/Next), Assignments/Quizzes, Resources, 1-to-1 Chats.

---

## 12. Visual Design & Branding
- **Header:** Dark Blue `#0A2342`
- **Primary Buttons:** Green `#006B3F`
- **Accents / Badges:** Yellow `#FFC72C`
- **Background:** White `#FFFFFF`
- **Typography:** Large, legible fonts, mobile-first for low-end Android devices.
- **Branding:** `"ClassTraK"` on every screen + Footer `"Design And Build By PrimeSource Technologies"`.
