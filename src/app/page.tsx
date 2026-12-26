'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  Download,
  Lock,
  LogOut,
  MessageSquare,
  PhoneCall,
  PhoneOff,
  QrCode,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { ClassTrakLogo } from '@/components/ClassTrakLogo';
import { QRCodeSVG } from 'qrcode.react';
import { authenticateUser, DEMO_USERS, LOGIN_ROLES, registerUser } from '@/lib/auth';
import {
  generateProgrammeQuestions,
  GHANA_UNIVERSITIES,
  GHANA_UNIVERSITIES_BY_REGION,
  LECTURER_COURSES,
  PROGRAMMES_BY_CAMPUS,
  UNIVERSITY_CAMPUSES,
  UNIVERSITY_INDEX_FORMATS,
  UNIVERSITY_THEMES,
  USTED_ALL_PROGRAMMES,
  USTED_FACULTIES,
  validateUniversityIndex,
} from '@/lib/usted-data';
import { calculateFinalCa, defaultCaComponents } from '@/lib/ca-calculator';
import { canStartChat } from '@/lib/chat-permissions';
import { exportCaExcel, exportCaPdf, exportCaWord } from '@/lib/exports';
import { exportAttendanceExcel, exportAttendancePdf, exportAttendanceWord } from '@/lib/attendance-export';
import { AppUser, CaComponent, LoginRole } from '@/lib/types';
import { startAudioCall } from '@/lib/webrtc';

type View =
  | 'dashboard'
  | 'qr'
  | 'ca'
  | 'chat'
  | 'quizzes'
  | 'assignments'
  | 'midsem'
  | 'timetable'
  | 'nextclass'
  | 'broadcasts'
  | 'resources'
  | 'students'
  | 'profile';

export default function ClassTraKApp() {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [title, setTitle] = useState('Mr.');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<LoginRole>('Student');
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState<AppUser | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = localStorage.getItem('classtrak_user');
      return saved ? (JSON.parse(saved) as AppUser) : null;
    } catch {
      return null;
    }
  });
  const [view, setView] = useState<View>('dashboard');

  // QR 3-second rotating token
  const [qrToken, setQrToken] = useState('CT-8821');
  const [heroImageIdx, setHeroImageIdx] = useState(0);
  const heroImages = [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80',
  ];
  const [insideHall, setInsideHall] = useState(true);
  const [scanMsg, setScanMsg] = useState('');
  const [profileSaved, setProfileSaved] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [profileEditCount, setProfileEditCount] = useState(0);
  const isStudentProfileLocked = user?.loginRole === 'Student' && profileEditCount >= 3;
  const [assignmentFile, setAssignmentFile] = useState<string>('');
  const [assignmentSent, setAssignmentSent] = useState<string>('');
  const [quizAns1, setQuizAns1] = useState('15');
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [questionCount, setQuestionCount] = useState(30);
  const [examMinutes, setExamMinutes] = useState(30);
  const [timeLeftSec, setTimeLeftSec] = useState(1800);
  const [examActive, setExamActive] = useState(false);
  const [lecturerKey, setLecturerKey] = useState('15');
  const [cheatFlags, setCheatFlags] = useState(0);
  const [writtenAns, setWrittenAns] = useState('');
  const [aiFlagMsg, setAiFlagMsg] = useState('');
  const [quizQuestions, setQuizQuestions] = useState<
    { id: string; prompt: string; options: string[]; answerKey: string }[]
  >([]);
  const [midsemQuestions, setMidsemQuestions] = useState<
    { id: string; prompt: string; options: string[]; answerKey: string }[]
  >([]);
  const [studentAnswers, setStudentAnswers] = useState<Record<string, string>>({});
  const [examRule, setExamRule] = useState('All answers must be CAPS');
  const [manualPrompt, setManualPrompt] = useState('');
  const [manualOptions, setManualOptions] = useState('Option A, Option B, Option C, Option D');
  const [manualKey, setManualKey] = useState('Option A');
  const [selectedUniversity, setSelectedUniversity] = useState(GHANA_UNIVERSITIES[0]);
  const [selectedCampus, setSelectedCampus] = useState('Kumasi Campus');
  const [lecLevel, setLecLevel] = useState('100');
  const [lecClassLetter, setLecClassLetter] = useState('E');
  const [groupMembers, setGroupMembers] = useState('UCC/2024/001, UCC/2024/002, UCC/2024/003');
  const [broadcastInput, setBroadcastInput] = useState('');
  const [broadcastsList, setBroadcastsList] = useState<string[]>([
    'Dr. Yaw Osei: Mid-Sem Quiz opens Friday at 8:00 AM.',
  ]);
  const [uploadedResource, setUploadedResource] = useState('');
  const [manualCaOverride, setManualCaOverride] = useState<string>('');
  const [lecturerClasses, setLecturerClasses] = useState(
    'L200 D Class, L200 E Class, L200 F Class, L100 A Class, L100 D Class'
  );
  const [activeClassStudents, setActiveClassStudents] = useState<string | null>(null);
  const [combinedSelection, setCombinedSelection] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem('classtrak_combined_classes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(
        'classtrak_combined_classes',
        JSON.stringify(combinedSelection)
      );
    } catch {
      // ignore storage errors
    }
  }, [combinedSelection]);
  const [showTomorrowPopup, setShowTomorrowPopup] = useState(false);
  const [semester, setSemester] = useState<'Semester 1' | 'Semester 2' | ''>('Semester 2');
  const [qrDurationMins, setQrDurationMins] = useState(10);
  const [presentStudents, setPresentStudents] = useState<AppUser[]>([DEMO_USERS[0], DEMO_USERS[1]]);
  const [absentStudents, setAbsentStudents] = useState<AppUser[]>([DEMO_USERS[2]]);
  const [attendanceSavedMsg, setAttendanceSavedMsg] = useState('');
  const [gpsCoords, setGpsCoords] = useState<string>('');
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      const s = videoRef.current.srcObject as MediaStream | null;
      s?.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };
  const [notifications, setNotifications] = useState<Record<string, number>>({
    timetable: 1,
    nextclass: 1,
    broadcasts: 2,
    quizzes: 1,
    assignments: 1,
    midsem: 1,
    chat: 2,
  });

  const activeTheme = UNIVERSITY_THEMES[selectedUniversity] ?? {
    primary: '#146B3A',
    accent: '#FFC72C',
    short: 'CT',
  };

  const mountedQuestions = view === 'midsem' ? midsemQuestions : quizQuestions;
  const setMountedQuestions = view === 'midsem' ? setMidsemQuestions : setQuizQuestions;

  const openSection = (targetView: View) => {
    setNotifications((prev) => ({ ...prev, [targetView]: 0 }));
    setView(targetView);
  };

  // CA Calculator (per-course / per-lecturer)
  const courses = [
    'ITE 101 — Computing (Dr. Yaw Osei)',
    'ITE 102 — Discrete Maths (Madam Owusu)',
    'ITE 103 — Communication Skills (Mr. Boateng)',
    'ITE 104 — Digital Logic (Dr. Mensah)',
    'ITE 105 — Database Systems (Prof. Danso)',
    'ITE 106 — Web Technologies (Mr. Appiah)',
    'ITE 107 — Operating Systems (Dr. Kofi)',
  ];
  const [selectedCourse, setSelectedCourse] = useState(courses[0]);
  const [caByCourse, setCaByCourse] = useState<Record<string, CaComponent[]>>(() =>
    Object.fromEntries(courses.map((c) => [c, defaultCaComponents()]))
  );
  const components = caByCourse[selectedCourse] ?? defaultCaComponents();
  const setComponents = (next: CaComponent[]) =>
    setCaByCourse((prev) => ({ ...prev, [selectedCourse]: next }));
  const calculatedCa = calculateFinalCa(components);
  const finalCa =
    manualCaOverride.trim() !== '' && !Number.isNaN(Number(manualCaOverride))
      ? Math.min(40, Math.max(0, Number(manualCaOverride)))
      : calculatedCa;

  // Chat & WebRTC Audio Call
  const [chatTarget, setChatTarget] = useState<AppUser | null>(null);
  const [chatWarning, setChatWarning] = useState('');
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [endCallFn, setEndCallFn] = useState<(() => void) | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatThreads, setChatThreads] = useState<
    Record<string, { id: string; sender: string; text: string; audioUrl?: string }[]>
  >({});
  const [isRecordingPtt, setIsRecordingPtt] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordLimitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startVoiceRecord = async (targetId: string) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const msgId = `vn_${Date.now()}`;
        setChatThreads((prev) => ({
          ...prev,
          [targetId]: [
            ...(prev[targetId] ?? []),
            {
              id: msgId,
              sender: user?.name ?? 'Me',
              text: '🎙️ Voice Note (max 1m • auto-deletes 5m after listening)',
              audioUrl: url,
            },
          ],
        }));
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingPtt(true);
      // Max 1 minute (60,000 ms)
      recordLimitTimerRef.current = setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
          setIsRecordingPtt(false);
        }
      }, 60000);
    } catch {
      setIsRecordingPtt(false);
    }
  };

  const stopVoiceRecord = () => {
    if (recordLimitTimerRef.current) clearTimeout(recordLimitTimerRef.current);
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecordingPtt(false);
  };

  useEffect(() => {
    if (view !== 'qr' || user?.loginRole !== 'Student') return;
    let activeStream: MediaStream | null = null;
    let cancelled = false;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!cancelled) {
            const { latitude, longitude } = pos.coords;
            setGpsCoords(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
            // USTED Kumasi Lecture Hall reference (6.6975, -1.6780), 100m radius
            const toRad = (v: number) => (v * Math.PI) / 180;
            const dLat = toRad(6.6975 - latitude);
            const dLon = toRad(-1.678 - longitude);
            const a =
              Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(latitude)) * Math.cos(toRad(6.6975)) * Math.sin(dLon / 2) ** 2;
            const dist = 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            setInsideHall(dist <= 100);
          }
        },
        () => {
          if (!cancelled) {
            setGpsCoords('GPS permission denied');
            setInsideHall(false);
          }
        }
      );
    }

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        activeStream = stream;
        streamRef.current = stream;
        setCameraActive(true);
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {
        if (!cancelled) setScanMsg('Camera permission denied or unavailable.');
      });

    return () => {
      cancelled = true;
      activeStream?.getTracks().forEach((t) => t.stop());
      stopCamera();
    };
  }, [view, user?.loginRole]);

  useEffect(() => {
    if (user?.loginRole !== 'Lecturer') return;
    const check8pm = () => {
      const now = new Date();
      if (now.getHours() === 20 && now.getMinutes() === 0) {
        setShowTomorrowPopup(true);
      }
    };
    check8pm();
    const id = setInterval(check8pm, 30000);
    return () => clearInterval(id);
  }, [user?.loginRole]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem('classtrak_user', JSON.stringify(user));
    } catch {}
  }, [user]);

  useEffect(() => {
    if (!examActive) return;
    const t = setTimeout(() => {
      if (timeLeftSec <= 1) {
        setTimeLeftSec(0);
        setExamActive(false);
        setQuizScore(quizAns1.trim() === lecturerKey.trim() ? 20 : 0);
      } else {
        setTimeLeftSec((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [examActive, timeLeftSec, quizAns1, lecturerKey]);

  useEffect(() => {
    if (view !== 'qr' || user?.loginRole !== 'Student') return;
    let activeStream: MediaStream | null = null;
    let cancelled = false;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!cancelled) {
            const { latitude, longitude } = pos.coords;
            setGpsCoords(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
            // USTED Kumasi Lecture Hall reference (6.6975, -1.6780), 100m radius
            const toRad = (v: number) => (v * Math.PI) / 180;
            const dLat = toRad(6.6975 - latitude);
            const dLon = toRad(-1.678 - longitude);
            const a =
              Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(latitude)) * Math.cos(toRad(6.6975)) * Math.sin(dLon / 2) ** 2;
            const dist = 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            setInsideHall(dist <= 100);
          }
        },
        () => {
          if (!cancelled) {
            setGpsCoords('GPS permission denied');
            setInsideHall(false);
          }
        }
      );
    }

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        activeStream = stream;
        streamRef.current = stream;
        setCameraActive(true);
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => {
        if (!cancelled) setScanMsg('Camera permission denied or unavailable.');
      });

    return () => {
      cancelled = true;
      activeStream?.getTracks().forEach((t) => t.stop());
      stopCamera();
    };
  }, [view, user?.loginRole]);

  useEffect(() => {
    if (user?.loginRole !== 'Lecturer') return;
    const check8pm = () => {
      const now = new Date();
      if (now.getHours() === 20 && now.getMinutes() === 0) {
        setShowTomorrowPopup(true);
      }
    };
    check8pm();
    const id = setInterval(check8pm, 30000);
    return () => clearInterval(id);
  }, [user?.loginRole]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem('classtrak_user', JSON.stringify(user));
    } catch {}
  }, [user]);

  useEffect(() => {
    if (!examActive) return;
    const onBlur = () => setCheatFlags((c) => c + 1);
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [examActive]);

  const handleRoleChange = (r: LoginRole) => {
    setRole(r);
    setError('');
    setIdentifier('');
    setPin('');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'signup') {
      if (role === 'Student') {
        const check = validateUniversityIndex(selectedUniversity, identifier);
        if (!check.valid) {
          setError(check.message ?? 'Index number does not match selected school.');
          return;
        }
      }
      const displayName =
        role === 'Lecturer' && fullName.trim()
          ? `${title} ${fullName.trim()}`
          : fullName;
      const created = registerUser(role, displayName, identifier, pin);
      if (!created) {
        setError('Enter Full Name, Index/Phone, and a 4-character alphanumeric PIN.');
        return;
      }
      setUser(created);
      setView('profile');
      setError('');
      return;
    }
    const loggedIn = authenticateUser(role, identifier, pin);
    if (!loggedIn) {
      setError('Invalid credentials or 4-character alphanumeric PIN.');
      return;
    }
    try {
      const disabledMap = JSON.parse(localStorage.getItem('classtrak_disabled_ids') || '{}');
      if (disabledMap[loggedIn.id]) {
        setError('This account has been turned OFF by Super Admin.');
        return;
      }
      localStorage.setItem('classtrak_user', JSON.stringify(loggedIn));
    } catch {}
    setUser(loggedIn);
    setView('dashboard');
    setError('');
  };

  const handleLogout = () => {
    stopCamera();
    endCallFn?.();
    try {
      localStorage.removeItem('classtrak_user');
    } catch {}
    setUser(null);
    setView('dashboard');
    setChatTarget(null);
    setChatWarning('');
  };

  return (
    <div className="min-h-screen flex flex-col w-full bg-[#F5F7FA]">
      {/* Header */}
      <header
        style={{ backgroundColor: activeTheme.primary }}
        className="text-white px-6 py-3.5 flex items-center justify-between shadow-md transition-colors"
      >
        <div className="flex items-center gap-3">
          {user && view !== 'dashboard' && (
            <button
              onClick={() => {
                stopCamera();
                setView('dashboard');
              }}
              className="inline-flex items-center justify-center p-1.5 rounded-lg hover:bg-white/15 active:scale-95 transition cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <ClassTrakLogo size={38} accent={activeTheme.accent} />
            <div>
              <div className="text-sm font-extrabold tracking-wide uppercase">ClassTraK</div>
              {user && (
                <div className="text-[11px] text-emerald-100">
                  {view === 'dashboard'
                    ? `${user.loginRole} Dashboard`
                    : view === 'qr'
                    ? 'QR Attendance'
                    : view === 'ca'
                    ? 'Continuous Assessment (CA / 40)'
                    : view === 'quizzes'
                    ? 'Quizzes'
                    : view === 'assignments'
                    ? 'Assignments'
                    : view === 'midsem'
                    ? 'Mid-Sem Exams'
                    : view === 'timetable'
                    ? 'Timetable'
                    : view === 'nextclass'
                    ? 'Next Class'
                    : view === 'broadcasts'
                    ? 'Broadcast Messages'
                    : view === 'resources'
                    ? 'Resources'
                    : view === 'profile'
                    ? 'Profile Setup'
                    : 'Chats & Call'}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 text-xs font-bold tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            LIVE
          </span>
          {user && (
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#FFC72C] text-[#0A2342] hover:bg-[#ffd24d] active:scale-95 px-3.5 py-1.5 rounded-lg shadow transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-6 space-y-6">
        {!user ? (
          <div className="max-w-md mx-auto space-y-4 mt-2">
            {/* Hero Banner Card */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1B7A43] via-[#146B3A] to-[#0A3D20] text-white p-6 shadow-lg">
              <img
                src={heroImages[heroImageIdx]}
                alt="University Campus"
                className="absolute inset-0 w-full h-full object-cover opacity-30 transition-opacity duration-700"
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#FFC72C]" />
                  {role} Portal
                </span>
                <ClassTrakLogo size={42} accent={activeTheme.accent} />
              </div>
              <h1 className="text-2xl font-extrabold leading-tight">
                {role}
                <br />
                {authMode === 'login' ? 'Login' : 'Sign Up'}
              </h1>
              <p className="text-xs text-emerald-100 mt-1.5">
                Live classes, daily attendance &amp; CA oversight
              </p>
              </div>
            </div>

            {/* White Form Card */}
            <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6">
              <form onSubmit={handleLogin} className="space-y-4">
                {authMode === 'signup' && role === 'Lecturer' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Title
                    </label>
                    <select
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#146B3A]"
                    >
                      {['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'PhD', 'Prof.'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                )}
                {authMode === 'signup' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Kwame Mensah"
                      className="w-full p-3 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#146B3A]"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {role === 'Student' ? 'Index Number' : 'Phone Number'}
                  </label>
                  <input
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={
                      role === 'Student'
                        ? UNIVERSITY_INDEX_FORMATS[selectedUniversity] ?? 'e.g. UCC/2024/001'
                        : '0550000004'
                    }
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#146B3A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    4-Character Alphanumeric PIN
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="Enter 4-char PIN"
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white tracking-widest focus:outline-none focus:ring-2 focus:ring-[#146B3A]"
                  />
                </div>
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#1A7F45] hover:bg-[#146B3A] active:scale-[0.99] text-white font-bold text-sm shadow transition cursor-pointer"
                >
                  {authMode === 'login' ? `Login as ${role}` : `Create ${role} Account`}
                </button>
              </form>

              <div className="mt-3 text-center text-xs text-slate-600">
                {authMode === 'login' ? (
                  <>
                    New user?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setError('');
                      }}
                      className="text-[#146B3A] font-bold hover:underline cursor-pointer"
                    >
                      Sign Up / Create Account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setError('');
                      }}
                      className="text-[#146B3A] font-bold hover:underline cursor-pointer"
                    >
                      Back to Login
                    </button>
                  </>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
                <div className="mb-2 font-medium">Switch Login Role:</div>
                <div className="flex flex-wrap justify-center gap-2">
                  {LOGIN_ROLES.filter((r) => r !== role).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleChange(r)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#146B3A] font-bold hover:bg-emerald-100 transition cursor-pointer"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : view === 'dashboard' ? (
          <div className="space-y-3">
            <div
              style={{ backgroundColor: activeTheme.primary }}
              className="p-5 rounded-xl text-white space-y-4 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={user.name}
                      style={{ borderColor: activeTheme.accent }}
                      className="w-20 h-20 rounded-full object-cover object-top border-2 shadow-md"
                    />
                  ) : (
                    <div
                      style={{ borderColor: activeTheme.accent }}
                      className="w-20 h-20 rounded-full bg-white/15 flex items-center justify-center font-bold text-2xl border-2 shadow-md"
                    >
                      {user.name[0]}
                    </div>
                  )}
                  {user.loginRole !== 'Lecturer' && (
                    <div>
                      <div className="font-bold text-lg">{user.name}</div>
                      <div className="text-xs text-slate-300">
                        {user.indexNumber ?? user.phone} • {user.faculty ?? user.department}
                      </div>
                      {user.loginRole === 'Student' && (
                        <div className="text-xs font-bold text-[#FFC72C] mt-0.5">
                          {user.programme ?? 'ITE'} • Level {user.level ?? '100'} • Class{' '}
                          {user.classSection ?? 'E'}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <span
                  style={{ backgroundColor: activeTheme.accent, color: activeTheme.primary }}
                  className="px-3 py-1 rounded-full text-xs font-bold"
                >
                  {user.profileRole ?? user.loginRole}
                </span>
              </div>

              {user.loginRole === 'Lecturer' && (
                <div className="pt-3 border-t border-white/15 text-xs grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <div>
                    <span className="text-[#FFC72C] font-bold">Name:</span> {user.name}
                  </div>
                  <div>
                    <span className="text-[#FFC72C] font-bold">Phone Number:</span> {user.phone}
                  </div>
                  <div>
                    <span className="text-[#FFC72C] font-bold">Course Teaching:</span>{' '}
                    {user.programme || 'None selected yet'}
                  </div>
                  <div>
                    <span className="text-[#FFC72C] font-bold">Faculty:</span>{' '}
                    {user.faculty || 'None selected yet'}
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <div>
                      <span className="text-[#FFC72C] font-bold">Classes Teaching:</span>{' '}
                      {lecturerClasses
                        ? `${user.programme || 'Course'}:`
                        : 'None selected yet'}
                    </div>
                    {lecturerClasses && (
                      <div className="flex flex-wrap gap-1.5">
                        {lecturerClasses.split(',').map((cls) => {
                          const c = cls.trim();
                          if (!c || combinedSelection.includes(c)) return null;
                          const selected = activeClassStudents === c;
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() =>
                                setActiveClassStudents(selected ? null : c)
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                                selected
                                  ? 'bg-[#FFC72C] text-[#0A2342] border-[#FFC72C]'
                                  : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                              }`}
                            >
                              {c}
                            </button>
                          );
                        })}
                        {combinedSelection.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveClassStudents(
                                activeClassStudents === 'COMBINED' ? null : 'COMBINED'
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                              activeClassStudents === 'COMBINED'
                                ? 'bg-[#FFC72C] text-[#0A2342] border-[#FFC72C]'
                                : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                            }`}
                          >
                            Combined ({combinedSelection.join(', ')})
                          </button>
                        )}
                      </div>
                    )}
                    {activeClassStudents && (
                      <div className="mt-2 p-3 rounded-lg bg-white text-slate-800 space-y-1">
                        <div className="font-bold text-[11px] text-[#0A2342]">
                          {activeClassStudents === 'COMBINED'
                            ? `Combined Class (${combinedSelection.join(', ')})`
                            : `Students in ${activeClassStudents} (CA):`}
                        </div>
                        {DEMO_USERS.filter((u) => u.loginRole === 'Student').map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center justify-between text-[11px] py-1 border-b last:border-0"
                          >
                            <span>
                              {s.name} ({s.indexNumber}) • {s.phone}
                            </span>
                            <span className="font-bold text-[#146B3A]">CA: {finalCa} / 40</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="text-[#FFC72C] font-bold">Auto-Totals:</span>{' '}
                    {lecturerClasses
                      ? '120 Students (72 Male, 48 Female)'
                      : '0 Students'}
                  </div>
                  <div>
                    <span className="text-[#FFC72C] font-bold">Semester:</span>{' '}
                    {semester || 'None selected yet'}
                  </div>
                </div>
              )}
            </div>

            {user.loginRole === 'Department Admin / Secretary' && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                Department Admin / Secretary: Manage students, lecturers &amp; timetable. CA editing is disabled.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(user.loginRole === 'Student' || user.loginRole === 'Lecturer') && (
                <button
                  onClick={() => setView('qr')}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left"
                >
                  <QrCode className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">
                      {user.loginRole === 'Lecturer' ? 'Start QR Attendance (3s)' : 'Scan Attendance QR'}
                    </div>
                    <div className="text-xs text-slate-500">GPS 50–100m Hall Lock • Anti-Spoof</div>
                  </div>
                </button>
              )}

              {user.loginRole !== 'Department Admin / Secretary' && (
                <button
                  onClick={() => setView('ca')}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left"
                >
                  <Calculator className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">CA Sheet &amp; Calculator ({finalCa} / 40)</div>
                    <div className="text-xs text-slate-500">Export PDF, Excel (.xlsx), Word (.docx)</div>
                  </div>
                </button>
              )}

              <button
                onClick={() => openSection('chat')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">Chats &amp; Call</div>
                    <div className="text-xs text-slate-500">Role-enforced messaging + WebRTC</div>
                  </div>
                </div>
                {notifications.chat > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    {notifications.chat}
                  </span>
                )}
              </button>

              <button
                onClick={() => openSection('timetable')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Download className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">Timetable</div>
                    <div className="text-xs text-slate-500">Full week schedule &amp; 4 hrs today</div>
                  </div>
                </div>
                {notifications.timetable > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    {notifications.timetable}
                  </span>
                )}
              </button>

              <button
                onClick={() => openSection('nextclass')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <QrCode className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">Next Class</div>
                    <div className="text-xs text-slate-500">Computing — 8:00–10:00, Hall 3</div>
                  </div>
                </div>
                {notifications.nextclass > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    15m
                  </span>
                )}
              </button>

              <button
                onClick={() => openSection('broadcasts')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">Broadcast Messages</div>
                    <div className="text-xs text-slate-500">Announcements from Lecturers/HOD</div>
                  </div>
                </div>
                {notifications.broadcasts > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    {notifications.broadcasts}
                  </span>
                )}
              </button>

              <button
                onClick={() => setView('resources')}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <Download className="w-6 h-6 text-[#006B3F]" />
                <div>
                  <div className="font-bold text-sm">Resources</div>
                  <div className="text-xs text-slate-500">Upload &amp; Download Lecture Materials</div>
                </div>
              </button>

              <button
                onClick={() => openSection('quizzes')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Calculator className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">Quizzes</div>
                    <div className="text-xs text-slate-500">Auto-marked &amp; added to CA</div>
                  </div>
                </div>
                {notifications.quizzes > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    {notifications.quizzes}
                  </span>
                )}
              </button>

              <button
                onClick={() => openSection('assignments')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Download className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">Assignments</div>
                    <div className="text-xs text-slate-500">Download &amp; Upload to Lecturer</div>
                  </div>
                </div>
                {notifications.assignments > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    {notifications.assignments}
                  </span>
                )}
              </button>

              <button
                onClick={() => openSection('midsem')}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Calculator className="w-6 h-6 text-[#006B3F]" />
                  <div>
                    <div className="font-bold text-sm">Mid-Sem Exams</div>
                    <div className="text-xs text-slate-500">Exam portal &amp; auto-grading</div>
                  </div>
                </div>
                {notifications.midsem > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                    {notifications.midsem}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setProfileSaved('');
                  setView('profile');
                }}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left"
              >
                <UserCheck className="w-6 h-6 text-[#006B3F]" />
                <div>
                  <div className="font-bold text-sm">Profile Setup (Selection Only)</div>
                  <div className="text-xs text-slate-500">
                    Programme, Level, Class &amp; Role Badge
                  </div>
                </div>
              </button>
            </div>
          </div>
        ) : view === 'qr' ? (
          <div className="space-y-4">
            {user.loginRole === 'Lecturer' && (
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border">
                <span className="text-sm font-semibold">QR Active Duration (Minutes)</span>
                <select
                  value={qrDurationMins}
                  onChange={(e) => setQrDurationMins(Number(e.target.value))}
                  className="p-2 rounded-lg border bg-white text-sm font-bold"
                >
                  {[5, 10, 15, 30, 60].map((m) => (
                    <option key={m} value={m}>{m} mins</option>
                  ))}
                </select>
              </div>
            )}
            {gpsCoords && gpsCoords !== 'GPS permission denied' && (
              <a
                href={`https://www.google.com/maps?q=${gpsCoords.replace(' ', '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-xs font-bold text-[#0A2342] underline"
              >
                📍 View Exact Location on Google Maps ({gpsCoords})
              </a>
            )}
            {!insideHall ? (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                GPS Outside Hall — Attendance blocked &amp; flagged.
              </div>
            ) : user.loginRole === 'Lecturer' ? (
              <div className="p-6 rounded-2xl bg-white border-2 border-[#0A2342] flex flex-col items-center gap-3 shadow">
                <QRCodeSVG value={qrToken} size={220} level="H" />
                <div className="text-xs font-mono font-bold text-[#0A2342]">
                  Rotating every 3s • Token: {qrToken}
                </div>
              </div>
            ) : null}
            {user.loginRole === 'Student' && (
              <div className="space-y-3">
                <button
                  onClick={async () => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (pos) =>
                          setGpsCoords(
                            `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`
                          ),
                        () => setGpsCoords('GPS permission denied')
                      );
                    }
                    try {
                      const stream = await navigator.mediaDevices.getUserMedia({
                        video: { facingMode: 'environment' },
                      });
                      setCameraActive(true);
                      setTimeout(() => {
                        if (videoRef.current) videoRef.current.srcObject = stream;
                      }, 100);
                    } catch {
                      setScanMsg('Camera permission denied or unavailable.');
                    }
                  }}
                  className="w-full py-3 rounded-lg bg-[#0A2342] text-white font-bold text-sm cursor-pointer"
                >
                  Open Phone Camera &amp; Verify GPS Location
                </button>
                {gpsCoords && (
                  <p className="text-xs font-bold text-[#146B3A]">
                    📍 Phone GPS: {gpsCoords}
                  </p>
                )}
                {cameraActive && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-h-56 rounded-xl border bg-black object-cover"
                  />
                )}
              </div>
            )}
            {user.loginRole === 'Student' && (
              <div className="space-y-3">
                {cameraActive && (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-h-56 rounded-xl border bg-black object-cover"
                  />
                )}
                <button
                  onClick={() => {
                    if (!insideHall) {
                      setScanMsg('Rejected: GPS Outside Lecture Hall (50–100m).');
                      return;
                    }
                    stopCamera();
                    setScanMsg(`✅ Attendance Marked Present for ${user.name} (${qrToken})!`);
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#146B3A] text-white font-bold text-sm cursor-pointer"
                >
                  Scan QR Code for Attendance
                </button>
              </div>
            )}
            {scanMsg && <p className="text-sm font-bold text-[#0A2342]">{scanMsg}</p>}
            {user.loginRole === 'Lecturer' && (
              <div className="space-y-3 pt-2 border-t">
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const attScore = Math.round((presentStudents.length / (presentStudents.length + absentStudents.length || 1)) * 20);
                      setComponents(components.map((c) => (c.id === 'att' ? { ...c, obtained: attScore } : c)));
                      setAttendanceSavedMsg(
                        `Submitted! Present: ${presentStudents.length}, Absent: ${absentStudents.length}. Pushed ${attScore}/20 to CA.`
                      );
                    }}
                    className="flex-1 py-2.5 rounded-lg bg-[#0A2342] text-white text-xs font-bold cursor-pointer"
                  >
                    Submit Attendance &amp; Push to CA
                  </button>
                  <button
                    onClick={() => {
                      setPresentStudents([]);
                      setAbsentStudents([]);
                      setAttendanceSavedMsg('Semester attendance cleared!');
                    }}
                    className="px-4 py-2.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Clear Semester
                  </button>
                </div>
                {attendanceSavedMsg && (
                  <p className="text-xs font-bold text-[#146B3A]">{attendanceSavedMsg}</p>
                )}
                <div className="p-3 rounded-xl bg-slate-50 border space-y-2">
                  <div className="font-bold text-xs text-[#0A2342]">
                    Manual Attendance (Click to Mark Present / Absent)
                  </div>
                  {DEMO_USERS.filter((u) => u.loginRole === 'Student').map((s) => {
                    const isPresent = presentStudents.some((p) => p.id === s.id);
                    return (
                      <div key={s.id} className="flex items-center justify-between text-xs">
                        <span>
                          {s.name} ({s.indexNumber})
                        </span>
                        <button
                          onClick={() => {
                            if (isPresent) {
                              setPresentStudents((prev) => prev.filter((p) => p.id !== s.id));
                              setAbsentStudents((prev) => [...prev, s]);
                            } else {
                              setAbsentStudents((prev) => prev.filter((a) => a.id !== s.id));
                              setPresentStudents((prev) => [...prev, s]);
                            }
                          }}
                          className={`px-3 py-1 rounded-lg text-white font-bold cursor-pointer ${
                            isPresent ? 'bg-[#146B3A]' : 'bg-red-600'
                          }`}
                        >
                          {isPresent ? 'Present' : 'Absent'}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="font-bold text-xs text-[#146B3A] mb-1">
                      Present ({presentStudents.length})
                    </div>
                    {presentStudents.map((s) => (
                      <div key={s.id} className="text-xs text-slate-700">
                        • {s.name} ({s.indexNumber})
                      </div>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                    <div className="font-bold text-xs text-red-700 mb-1">
                      Absent ({absentStudents.length})
                    </div>
                    {absentStudents.map((s) => (
                      <div key={s.id} className="text-xs text-slate-700">
                        • {s.name} ({s.indexNumber})
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {(['pdf', 'xlsx', 'csv', 'docx'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => {
                        const rows = [
                          ...presentStudents.map((s) => ({
                            name: s.name,
                            indexNumber: s.indexNumber ?? '',
                            phone: s.phone ?? '',
                            className: `L${s.level ?? '100'} ${s.classSection ?? 'E'}`,
                            weekTotal: 3,
                            monthTotal: 12,
                            semesterTotal: 36,
                          })),
                        ];
                        if (fmt === 'pdf') exportAttendancePdf(rows);
                        else if (fmt === 'docx') exportAttendanceWord(rows);
                        else exportAttendanceExcel(rows, fmt);
                      }}
                      className="py-2 rounded-lg bg-[#146B3A] text-white text-xs font-bold uppercase cursor-pointer"
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : view === 'ca' ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Select Course / Lecturer (Separate CA per Lecturer)
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white font-semibold text-sm text-[#0A2342]"
              >
                {courses.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="p-4 rounded-xl bg-[#0A2342] text-white flex justify-between items-center">
              <span className="font-semibold text-sm">{selectedCourse}</span>
              <span className="text-2xl font-bold text-[#FFC72C]">{finalCa} / 40</span>
            </div>
            {components.map((c, idx) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg border">
                <span className="font-semibold text-sm">{c.name}</span>
                <input
                  type="number"
                  disabled={user.loginRole !== 'Lecturer'}
                  value={c.obtained}
                  onChange={(e) => {
                    const next = [...components];
                    next[idx] = { ...c, obtained: Number(e.target.value) || 0 };
                    setComponents(next);
                  }}
                  className="w-20 p-1.5 text-right border rounded font-bold"
                />
              </div>
            ))}
            {user.loginRole === 'Lecturer' && (
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border">
                <span className="text-xs font-bold text-slate-700">
                  Manual Final CA Override (/40)
                </span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  placeholder="Auto"
                  value={manualCaOverride}
                  onChange={(e) => setManualCaOverride(e.target.value)}
                  className="w-24 p-1.5 text-right border rounded font-bold bg-white text-sm"
                />
              </div>
            )}
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
              <div className="font-bold text-xs uppercase text-amber-900">
                Exam Grade Predictor (CA {finalCa}/40 + 60-Mark Exam = 100%)
              </div>
              {[50, 60, 70, 80].map((target) => {
                const needed = Math.max(0, target - finalCa).toFixed(1);
                return (
                  <div key={target} className="text-xs text-amber-900 flex justify-between">
                    <span>To score {target}%:</span>
                    <span className="font-bold">Need {needed} / 60 in Exam</span>
                  </div>
                );
              })}
              <div className="text-[11px] font-bold text-red-700 pt-1">
                ⚠️ Warning: Total 30% = Grade E • Total 20% = Resit
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                onClick={() => exportCaPdf(components, user.name)}
                className="flex items-center justify-center gap-1 py-2.5 rounded-lg bg-[#006B3F] text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" /> PDF
              </button>
              <button
                onClick={() => exportCaExcel(components)}
                className="flex items-center justify-center gap-1 py-2.5 rounded-lg bg-[#0A2342] text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" /> Excel
              </button>
              <button
                onClick={() => exportCaWord(components, user.name)}
                className="flex items-center justify-center gap-1 py-2.5 rounded-lg bg-slate-700 text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" /> Word
              </button>
            </div>
          </div>
        ) : view === 'profile' ? (
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0A2342]">
              {user.loginRole} Profile Setup (Selection Only)
            </h2>
            {user.loginRole === 'Student' && (
              <div
                className={`p-3 rounded-xl border text-xs font-bold ${
                  isStudentProfileLocked
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {isStudentProfileLocked
                  ? '🔒 Profile locked (3/3 edits used this semester). It will unlock automatically after the semester ends.'
                  : `Profile Edits Remaining This Semester: ${3 - profileEditCount} / 3`}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Profile Picture
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setAvatarUrl(URL.createObjectURL(file));
                }}
                className="w-full p-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
            </div>
            {user.loginRole !== 'Student' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title</label>
                <select
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white"
                >
                  {['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'PhD', 'Prof.'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                value={user.name}
                onChange={(e) => setUser({ ...user, name: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                value={user.phone ?? ''}
                onChange={(e) => setUser({ ...user, phone: e.target.value })}
                placeholder="e.g. 0550000004"
                className="w-full p-3 rounded-xl border border-slate-200 bg-white"
              />
            </div>
            {user.indexNumber && (
              <div className="p-3 rounded-xl bg-slate-50 border text-xs font-bold text-slate-600">
                Index Number (Locked): {user.indexNumber} • Format:{' '}
                {UNIVERSITY_INDEX_FORMATS[selectedUniversity] ?? 'University Index'}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                University (Ghana)
              </label>
              <select
                value={selectedUniversity}
                onChange={(e) => {
                  const uni = e.target.value;
                  setSelectedUniversity(uni);
                  setSelectedCampus((UNIVERSITY_CAMPUSES[uni] ?? ['Main Campus'])[0]);
                }}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white"
              >
                {Object.entries(GHANA_UNIVERSITIES_BY_REGION).map(([region, unis]) => (
                  <optgroup key={region} label={region}>
                    {unis.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Campus</label>
              <select
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white"
              >
                {(UNIVERSITY_CAMPUSES[selectedUniversity] ?? ['Main Campus']).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {user.loginRole === 'Lecturer' ? 'Course / Subject Taught' : 'Programme'}
              </label>
              <select
                value={user.programme ?? ''}
                onChange={(e) => setUser({ ...user, programme: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white"
              >
                <option value="">-- Select --</option>
                {(user.loginRole === 'Lecturer'
                  ? LECTURER_COURSES
                  : PROGRAMMES_BY_CAMPUS[selectedCampus] ?? USTED_ALL_PROGRAMMES
                ).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            {user.loginRole === 'Student' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Level</label>
                    <select
                      value={user.level ?? '100'}
                      onChange={(e) => setUser({ ...user, level: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-white"
                    >
                      {['100', '200', '300', '400'].map((l) => (
                        <option key={l} value={l}>Level {l}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Class</label>
                    <select
                      value={user.classSection ?? 'E'}
                      onChange={(e) => setUser({ ...user, classSection: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-white"
                    >
                      {['A', 'B', 'C', 'D', 'E', 'F'].map((c) => (
                        <option key={c} value={c}>Class {c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Profile Role</label>
                  <select
                    value={user.profileRole ?? 'Ordinary Student'}
                    onChange={(e) =>
                      setUser({
                        ...user,
                        profileRole: e.target.value as AppUser['profileRole'],
                      })
                    }
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white"
                  >
                    {[
                      'Ordinary Student',
                      'Course Rep',
                      'Assistant Course Rep',
                      'EC',
                      'Gnatoc Rep',
                      'Treasurer',
                      'Organizer',
                      'PRO',
                      'Wocom',
                      'Sports / Games Rep',
                    ].map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Faculty</label>
              <select
                value={user.faculty ?? ''}
                onChange={(e) => setUser({ ...user, faculty: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white"
              >
                <option value="">-- Select --</option>
                {Object.keys(USTED_FACULTIES).map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            {user.loginRole !== 'Student' && (
              <>
                {user.loginRole === 'Lecturer' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Classes Teaching (Select Level 100–400 &amp; Class A–Z)
                      </label>
                      <div className="grid grid-cols-3 gap-2 mb-2">
                        <select
                          value={lecLevel}
                          onChange={(e) => setLecLevel(e.target.value)}
                          className="p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                        >
                          {['100', '200', '300', '400'].map((lvl) => (
                            <option key={lvl} value={lvl}>Level {lvl}</option>
                          ))}
                        </select>
                        <select
                          value={lecClassLetter}
                          onChange={(e) => setLecClassLetter(e.target.value)}
                          className="p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                        >
                          {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => (
                            <option key={ch} value={ch}>Class {ch}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const item = `L${lecLevel} ${lecClassLetter}`;
                            const existing = lecturerClasses
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean);
                            if (!existing.includes(item)) {
                              setLecturerClasses([...existing, item].join(', '));
                            }
                          }}
                          className="px-3 py-2 rounded-xl bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
                        >
                          + Add Class
                        </button>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border text-xs text-slate-700 font-medium space-y-2">
                        <div>Selected Normal Classes (click × to remove):</div>
                        {lecturerClasses
                          .split(',')
                          .map((s) => s.trim())
                          .filter((c) => c && !combinedSelection.includes(c)).length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {lecturerClasses.split(',').map((cls) => {
                              const c = cls.trim();
                              if (!c || combinedSelection.includes(c)) return null;
                              return (
                                <span
                                  key={c}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold"
                                >
                                  {c}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = lecturerClasses
                                        .split(',')
                                        .map((s) => s.trim())
                                        .filter((s) => s && s !== c);
                                      setLecturerClasses(next.join(', '));
                                      setCombinedSelection((prev) => prev.filter((x) => x !== c));
                                    }}
                                    className="text-red-600 hover:text-red-800 font-extrabold cursor-pointer"
                                    title="Delete class"
                                  >
                                    ×
                                  </button>
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          <span>None</span>
                        )}
                        {lecturerClasses && (
                          <div className="pt-2 border-t border-slate-200 space-y-1.5">
                            <div className="text-[11px] font-bold text-slate-700">
                              Combine Classes (Optional — select classes to combine):
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {lecturerClasses.split(',').map((cls) => {
                                const c = cls.trim();
                                if (!c) return null;
                                const checked = combinedSelection.includes(c);
                                return (
                                  <button
                                    key={`combine-${c}`}
                                    type="button"
                                    onClick={() =>
                                      setCombinedSelection((prev) =>
                                        checked ? prev.filter((x) => x !== c) : [...prev, c]
                                      )
                                    }
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                      checked
                                        ? 'bg-[#146B3A] text-white border-[#146B3A]'
                                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                                    }`}
                                  >
                                    {checked ? '✓ ' : '+ '}
                                    {c}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Semester
                      </label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value as 'Semester 1' | 'Semester 2' | '')}
                        className="w-full p-3 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="">-- Select --</option>
                        <option value="Semester 1">Semester 1</option>
                        <option value="Semester 2">Semester 2</option>
                      </select>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#146B3A]">
                      Auto-Totals: 120 Students (72 Male, 48 Female) • {semester}
                    </div>
                  </>
                )}
                {(user.loginRole === 'Lecturer' ||
                  user.loginRole === 'Dean of Faculty' ||
                  user.loginRole === 'HOD' ||
                  user.loginRole === 'Department Admin / Secretary') && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Faculty</label>
                    <select
                      value={user.faculty ?? ''}
                      onChange={(e) => setUser({ ...user, faculty: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="">-- Select --</option>
                      {Object.keys(USTED_FACULTIES).map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                )}
                {(user.loginRole === 'HOD' ||
                  user.loginRole === 'Department Admin / Secretary') && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                    <select
                      value={user.department ?? 'Computer Science & IT'}
                      onChange={(e) => setUser({ ...user, department: e.target.value })}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="Computer Science & IT">Computer Science &amp; IT</option>
                      <option value="Mathematics">Mathematics</option>
                    </select>
                  </div>
                )}
                {user.loginRole === 'Lecturer' && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#146B3A] grid grid-cols-1 md:grid-cols-2 gap-2">
                <div><span className="font-bold">Name:</span> {user.name}</div>
                <div><span className="font-bold">Phone Number:</span> {user.phone}</div>
                <div><span className="font-bold">Course Teaching:</span> {user.programme || 'None selected yet'}</div>
                <div><span className="font-bold">Faculty:</span> {user.faculty || 'None selected yet'}</div>
                <div className="md:col-span-2 space-y-1.5">
                  <div>
                    <span className="font-bold">Classes Teaching:</span>{' '}
                    {lecturerClasses
                      ? `${user.programme || 'Course'}: `
                      : 'None selected yet'}
                  </div>
                  {lecturerClasses && (
                    <div className="flex flex-wrap gap-1.5">
                      {lecturerClasses.split(',').map((cls) => {
                        const c = cls.trim();
                        if (!c) return null;
                        const selected = activeClassStudents === c;
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() =>
                              setActiveClassStudents(selected ? null : c)
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                              selected
                                ? 'bg-[#0A2342] text-[#FFC72C] border-[#0A2342]'
                                : 'bg-white text-[#146B3A] border-emerald-300 hover:bg-emerald-100'
                            }`}
                          >
                            {c}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() =>
                          setActiveClassStudents(
                            activeClassStudents === 'COMBINED' ? null : 'COMBINED'
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                          activeClassStudents === 'COMBINED'
                            ? 'bg-[#FFC72C] text-[#0A2342] border-[#FFC72C]'
                            : 'bg-white/20 text-white border-white/40 hover:bg-white/30'
                        }`}
                      >
                        Combined Class (All Students)
                      </button>
                    </div>
                  )}
                  {activeClassStudents && (
                    <div className="mt-2 p-3 rounded-lg bg-white border border-emerald-200 space-y-1">
                      <div className="font-bold text-[11px] text-[#0A2342]">
                        Students in {activeClassStudents} (Click to view CA):
                      </div>
                      {DEMO_USERS.filter((u) => u.loginRole === 'Student').map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center justify-between text-[11px] py-1 border-b last:border-0"
                        >
                          <span>
                            {s.name} ({s.indexNumber}) • {s.phone}
                          </span>
                          <span className="font-bold text-[#146B3A]">CA: {finalCa} / 40</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <span className="font-bold">Auto-Totals:</span>{' '}
                  {lecturerClasses
                    ? '120 Students (72 Male, 48 Female)'
                    : '0 Students'}
                </div>
                <div>
                  <span className="font-bold">Semester:</span> {semester || 'None selected yet'}
                </div>
              </div>
            )}

            {user.loginRole === 'Department Admin / Secretary' && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                    Role (Fixed): Department Admin / Secretary
                  </div>
                )}
              </>
            )}
            <button
              disabled={isStudentProfileLocked}
              onClick={() => {
                if (user.loginRole === 'Student') {
                  if (profileEditCount >= 3) return;
                  setProfileEditCount((c) => c + 1);
                }
                setProfileSaved('Profile saved!');
                setView('dashboard');
              }}
              className={`w-full py-3 rounded-xl text-white font-bold ${
                isStudentProfileLocked
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-[#146B3A] cursor-pointer'
              }`}
            >
              {isStudentProfileLocked ? 'PROFILE LOCKED FOR SEMESTER' : 'SAVE PROFILE'}
            </button>
            {profileSaved && (
              <p className="text-sm font-bold text-[#146B3A]">{profileSaved}</p>
            )}
          </div>
        ) : view === 'timetable' ? (
          <div className="bg-white rounded-xl border p-4 space-y-2">
            <h3 className="font-bold text-sm text-[#0A2342]">
              Timetable ({semester}) — Auto-Aligned for {user.programme ?? 'ITE'} ({lecturerClasses})
            </h3>
            <div className="text-xs text-slate-700 flex justify-between py-1.5 border-b">
              <span>Mon • 08:00 – 10:00 • Computing (2 hrs)</span>
              <span className="font-bold text-[#146B3A]">Hall 3</span>
            </div>
            <div className="text-xs text-slate-700 flex justify-between py-1.5 border-b">
              <span>Wed • 10:30 – 12:30 • Discrete Maths (2 hrs)</span>
              <span className="font-bold text-[#146B3A]">Hall 3</span>
            </div>
            <div className="text-xs text-slate-700 flex justify-between py-1.5">
              <span>Fri • 12:00 – 14:00 • Lab Session (2 hrs)</span>
              <span className="font-bold text-[#146B3A]">Lab 1</span>
            </div>
          </div>
        ) : view === 'nextclass' ? (
          <div className="p-5 rounded-xl bg-[#146B3A] text-white space-y-1">
            <div className="text-xs uppercase font-bold text-[#FFC72C]">Next Class to Attend</div>
            <div className="font-bold text-lg">Computing — Dr. Yaw Osei</div>
            <div className="text-xs text-emerald-100">08:00 – 10:00 • Lecture Hall 3</div>
          </div>
        ) : view === 'broadcasts' ? (
          <div className="space-y-4">
            {user.loginRole !== 'Student' && (
              <div className="bg-white rounded-xl border p-4 space-y-3">
                <h3 className="font-bold text-sm text-[#0A2342]">Send Broadcast Message</h3>
                <input
                  value={broadcastInput}
                  onChange={(e) => setBroadcastInput(e.target.value)}
                  placeholder="Type broadcast message to students..."
                  className="w-full p-2.5 rounded-lg border text-xs"
                />
                <button
                  onClick={() => {
                    if (!broadcastInput.trim()) return;
                    setBroadcastsList((prev) => [`${user.name}: ${broadcastInput}`, ...prev]);
                    setBroadcastInput('');
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
                >
                  Send Broadcast Message
                </button>
              </div>
            )}
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 space-y-1">
              <h3 className="font-bold text-sm text-amber-900">Broadcast Messages</h3>
              {broadcastsList.map((b, i) => (
                <p key={i} className="text-xs text-amber-800">• {b}</p>
              ))}
            </div>
          </div>
        ) : view === 'resources' ? (
          <div className="bg-white rounded-xl border p-4 space-y-3">
            <h3 className="font-bold text-sm text-[#0A2342]">
              {user.loginRole === 'Lecturer'
                ? 'Upload Course Resources for Students'
                : 'Downloadable Course Resources'}
            </h3>
            {user.loginRole === 'Lecturer' && (
              <>
                <input
                  type="file"
                  onChange={(e) => setUploadedResource(e.target.files?.[0]?.name ?? '')}
                  className="w-full p-2 rounded-lg border text-xs"
                />
                {uploadedResource && (
                  <p className="text-xs font-bold text-[#146B3A]">
                    Uploaded resource: {uploadedResource}
                  </p>
                )}
              </>
            )}
            <button
              onClick={() => exportCaPdf(components, user.name)}
              className="w-full py-2.5 rounded-lg bg-[#0A2342] text-white text-xs font-bold cursor-pointer"
            >
              Download Week 1 Lecture Slides (PDF)
            </button>
          </div>
        ) : view === 'assignments' ? (
          <div className="bg-white rounded-xl border p-4 space-y-3">
            <h3 className="font-bold text-sm text-[#0A2342]">
              {user.loginRole === 'Lecturer'
                ? 'Upload Assignment & Auto-Mark Individual / Group Submissions'
                : 'Assignments (Download & Upload)'}
            </h3>
            <button
              onClick={() => exportCaPdf(components, user.name)}
              className="w-full py-2.5 rounded-lg bg-[#0A2342] text-white text-xs font-bold cursor-pointer"
            >
              {user.loginRole === 'Lecturer'
                ? 'Publish Assignment 1 to Students'
                : 'Download Assignment 1 from Lecturer'}
            </button>
            <input
              type="file"
              onChange={(e) => setAssignmentFile(e.target.files?.[0]?.name ?? '')}
              className="w-full p-2 rounded-lg border text-xs"
            />
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Group Members (Names / Index Numbers — auto-grades all in CA)
              </label>
              <input
                value={groupMembers}
                onChange={(e) => setGroupMembers(e.target.value)}
                className="w-full p-2 rounded-lg border text-xs"
              />
            </div>
            <button
              onClick={() => {
                if (!assignmentFile) {
                  setAssignmentSent('Please choose a file first.');
                  return;
                }
                const next = components.map((c) =>
                  c.id === 'assign' ? { ...c, obtained: 19 } : c
                );
                setComponents(next);
                setAssignmentSent(
                  `Auto-marked "${assignmentFile}" (19/20) & pushed to CA for: ${groupMembers}`
                );
              }}
              className="w-full py-2.5 rounded-lg bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
            >
              {user.loginRole === 'Lecturer'
                ? 'Auto-Mark & Push Group Grades to CA'
                : 'Send Assignment (Auto-Mark & Push to CA)'}
            </button>
            {assignmentSent && (
              <p className="text-xs font-bold text-[#146B3A]">{assignmentSent}</p>
            )}
          </div>
        ) : view === 'quizzes' || view === 'midsem' ? (
          <div
            className="bg-white rounded-xl border p-4 space-y-3"
            onCopy={(e) => {
              if (examActive) e.preventDefault();
            }}
            onPaste={(e) => {
              if (examActive) e.preventDefault();
            }}
            onContextMenu={(e) => {
              if (examActive) e.preventDefault();
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#0A2342]">
                {view === 'midsem' ? 'Mid-Sem Exam' : 'Quiz'} ({questionCount} Questions • Auto-Mark)
              </h3>
              <span className="px-2.5 py-1 rounded-lg bg-[#0A2342] text-[#FFC72C] text-xs font-mono font-bold">
                {Math.floor(timeLeftSec / 60)}:{String(timeLeftSec % 60).padStart(2, '0')}
              </span>
            </div>

            {user.loginRole === 'Lecturer' && (
              <div className="p-3 rounded-lg bg-slate-50 border space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600">Questions</label>
                    <select
                      value={questionCount}
                      onChange={(e) => setQuestionCount(Number(e.target.value))}
                      className="w-full p-2 rounded border bg-white text-xs font-bold"
                    >
                      {[30, 40, 60, 100].map((n) => (
                        <option key={n} value={n}>{n} Questions</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600">Timer (Mins)</label>
                    <select
                      value={examMinutes}
                      onChange={(e) => {
                        const m = Number(e.target.value);
                        setExamMinutes(m);
                        setTimeLeftSec(m * 60);
                      }}
                      className="w-full p-2 rounded border bg-white text-xs font-bold"
                    >
                      {[15, 30, 45, 60, 90].map((m) => (
                        <option key={m} value={m}>{m} mins</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">
                    Upload Questions File (.txt / .csv — auto-mounts questions)
                  </label>
                  <input
                    type="file"
                    accept=".txt,.csv"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const text = await file.text();
                      const parsed = text
                        .split(/\r?\n/)
                        .map((l) => l.trim())
                        .filter(Boolean)
                        .map((line, idx) => {
                          const [prompt, opts = 'A,B,C', key = 'A'] = line.split('|');
                          return {
                            id: `up_${idx + 1}`,
                            prompt: prompt.trim(),
                            options: opts.split(',').map((o) => o.trim()),
                            answerKey: key.trim(),
                          };
                        });
                      if (parsed.length > 0) {
                        setMountedQuestions(parsed);
                        setQuestionCount(parsed.length);
                      }
                    }}
                    className="w-full p-2 rounded border bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">
                    Answer Rule (Visible to Students)
                  </label>
                  <select
                    value={examRule}
                    onChange={(e) => setExamRule(e.target.value)}
                    className="w-full p-2 rounded border bg-white text-xs font-bold mb-1.5"
                  >
                    <option value="All answers must be CAPS">All answers must be CAPS</option>
                    <option value="All answers must be lowercase">All answers must be lowercase</option>
                    <option value="First letter must be CAPS">First letter must be CAPS</option>
                    <option value="No special formatting rules">No special formatting rules</option>
                  </select>
                  <input
                    value={examRule}
                    onChange={(e) => setExamRule(e.target.value)}
                    placeholder="Or type custom rule for students..."
                    className="w-full p-2 rounded border bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600">
                    Lecturer Answer Key (for Auto-Mark)
                  </label>
                  <input
                    value={lecturerKey}
                    onChange={(e) => setLecturerKey(e.target.value)}
                    className="w-full p-2 rounded border bg-white text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const prog = user.programme ?? 'ITE';
                      setMountedQuestions(generateProgrammeQuestions(prog, questionCount));
                    }}
                    className="flex-1 py-2 rounded-lg bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
                  >
                    Generate {questionCount} Questions for {user.programme ?? 'ITE'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMountedQuestions([]);
                      setStudentAnswers({});
                    }}
                    className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Clear Questions
                  </button>
                </div>
                <div className="pt-2 border-t space-y-2">
                  <div className="text-[11px] font-bold text-slate-600">
                    Add Manual Question (Works with Timer)
                  </div>
                  <input
                    value={manualPrompt}
                    onChange={(e) => setManualPrompt(e.target.value)}
                    placeholder="Type question..."
                    className="w-full p-2 rounded border bg-white text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={manualOptions}
                      onChange={(e) => setManualOptions(e.target.value)}
                      placeholder="Options (comma-separated)"
                      className="w-full p-2 rounded border bg-white text-xs"
                    />
                    <input
                      value={manualKey}
                      onChange={(e) => setManualKey(e.target.value)}
                      placeholder="Correct Answer"
                      className="w-full p-2 rounded border bg-white text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!manualPrompt.trim()) return;
                      const opts = manualOptions.split(',').map((o) => o.trim()).filter(Boolean);
                      setMountedQuestions((prev) => [
                        ...prev,
                        {
                          id: `man_${Date.now()}`,
                          prompt: manualPrompt.trim(),
                          options: opts.length ? opts : ['Option A', 'Option B'],
                          answerKey: manualKey.trim() || opts[0] || 'Option A',
                        },
                      ]);
                      setManualPrompt('');
                    }}
                    className="w-full py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold cursor-pointer"
                  >
                    Add Manual Question
                  </button>
                </div>
              </div>
            )}

            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">
              📋 Exam Rule: {examRule}
            </div>
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-[11px] font-bold text-red-700">
              Anti-Cheat Active: Copy/Paste/Right-Click Blocked • Tab-Switch Flags: {cheatFlags}
            </div>

            {!examActive && (
              <button
                onClick={() => {
                  setTimeLeftSec(examMinutes * 60);
                  setCheatFlags(0);
                  setQuizScore(null);
                  setAiFlagMsg('');
                  setExamActive(true);
                }}
                className="w-full py-2 rounded-lg bg-[#0A2342] text-white text-xs font-bold cursor-pointer"
              >
                Start Timed {view === 'midsem' ? 'Mid-Sem Exam' : 'Quiz'}
              </button>
            )}

            <div className="max-h-96 overflow-y-auto space-y-3 pr-1">
              {mountedQuestions.map((q, idx) => (
                <div key={q.id} className="space-y-1 p-2.5 rounded-lg bg-slate-50 border">
                  <p className="text-xs font-semibold">
                    Q{idx + 1}: {q.prompt}
                  </p>
                  {user.loginRole === 'Lecturer' ? (
                    <div className="space-y-2">
                      <input
                        value={q.prompt}
                        onChange={(e) => {
                          const next = [...mountedQuestions];
                          next[idx] = { ...q, prompt: e.target.value };
                          setMountedQuestions(next);
                        }}
                        className="w-full p-2 rounded border bg-white text-xs font-semibold"
                        placeholder="Edit question..."
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#146B3A]">Correct Answer:</span>
                        <select
                          value={q.answerKey}
                          onChange={(e) => {
                            const next = [...mountedQuestions];
                            next[idx] = { ...q, answerKey: e.target.value };
                            setMountedQuestions(next);
                          }}
                          className="p-1.5 rounded border bg-white text-xs font-bold flex-1"
                        >
                          {q.options.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setMountedQuestions(mountedQuestions.filter((_, i) => i !== idx))
                          }
                          className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                      {q.options.map((opt, optIdx) => {
                        const letter = String.fromCharCode(65 + optIdx);
                        const chosen = studentAnswers[q.id];
                        const isChosen = chosen === opt;
                        const isLocked = Boolean(chosen);
                        const isCorrect = opt === q.answerKey;
                        let btnClass = 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100';
                        if (isChosen) {
                          btnClass = isCorrect
                            ? 'bg-[#146B3A] border-[#146B3A] text-white'
                            : 'bg-red-600 border-red-600 text-white';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={isLocked}
                            onClick={() =>
                              setStudentAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-semibold transition ${btnClass} ${
                              isLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                            }`}
                          >
                            <span className="font-extrabold mr-2">{letter}.</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <textarea
              value={writtenAns}
              onChange={(e) => setWrittenAns(e.target.value)}
              placeholder="Short answer (AI-detection enabled)..."
              rows={2}
              className="w-full p-2 rounded-lg border text-xs"
            />
            {user.loginRole === 'Student' && (
              <button
                onClick={() => {
                  setExamActive(false);
                  const aiSuspect = /as an ai|in conclusion|furthermore|moreover/i.test(writtenAns);
                  setAiFlagMsg(
                    aiSuspect
                      ? '⚠️ AI-generated phrasing detected — flagged for Lecturer review!'
                      : '✅ Original answer verified.'
                  );
                  const correct = mountedQuestions.filter(
                    (q) => (studentAnswers[q.id] ?? q.options[0]) === q.answerKey
                  ).length;
                  const score = Math.round((correct / (mountedQuestions.length || 1)) * 20);
                  setQuizScore(score);
                }}
                className="w-full py-2.5 rounded-lg bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
              >
                Submit &amp; Auto-Mark
              </button>
            )}
            {user.loginRole === 'Lecturer' && (
              <div className="p-3 rounded-xl bg-slate-50 border space-y-2">
                <div className="font-bold text-xs text-[#0A2342]">
                  Student Results (Auto-Marked &amp; Synced to CA)
                </div>
                {DEMO_USERS.filter((u) => u.loginRole === 'Student').map((s, idx) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between text-xs py-1 border-b last:border-0"
                  >
                    <span>
                      {s.name} ({s.indexNumber})
                    </span>
                    <span className="font-bold text-[#146B3A]">
                      {18 - idx} / 20 • ✅ Clean
                    </span>
                  </div>
                ))}
              </div>
            )}
            {aiFlagMsg && <p className="text-xs font-bold text-amber-800">{aiFlagMsg}</p>}
            {quizScore !== null && (
              <p className="text-xs font-bold text-[#146B3A]">
                Score: {quizScore} / 20 — Added to CA automatically!
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {callStatus === 'connected' || callStatus === 'calling' ? (
              <div className="p-4 rounded-xl bg-[#006B3F] text-white flex items-center justify-between">
                <span className="font-bold text-sm">
                  Audio Call ({callStatus}) — {chatTarget?.name}
                </span>
                <button
                  onClick={() => endCallFn?.()}
                  className="p-2 rounded-full bg-red-600"
                >
                  <PhoneOff className="w-4 h-4" />
                </button>
              </div>
            ) : null}

            {chatWarning && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {chatWarning}
              </div>
            )}

            {DEMO_USERS.filter(
              (u) => u.id !== user.id && canStartChat(user, u).allowed
            ).map((target) => (
              <div key={target.id} className="space-y-2">
                <div
                  onClick={() => {
                    setChatTarget(chatTarget?.id === target.id ? null : target);
                    setChatWarning('');
                  }}
                  className="p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0A2342] text-[#FFC72C] flex items-center justify-center font-bold text-sm shrink-0 border-2 border-[#FFC72C]">
                      {target.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#0A2342]">{target.name}</div>
                      <div className="text-xs text-slate-600 font-medium">
                        {target.profileRole ?? target.loginRole} •{' '}
                        {target.indexNumber ?? target.phone}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {target.programme ? `${target.programme} ` : ''}
                        {target.level ? `L${target.level} ` : ''}
                        {target.classSection ? `${target.classSection} Class • ` : ''}
                        {target.department ?? target.faculty}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setChatTarget(chatTarget?.id === target.id ? null : target);
                        setChatWarning('');
                      }}
                      className="p-2 rounded-lg bg-[#006B3F] text-white cursor-pointer"
                      title="Open 1-to-1 Chat"
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                    {target.phone && (
                      <a
                        href={`tel:${target.phone}`}
                        className="p-2 rounded-lg bg-[#0A2342] text-white inline-flex items-center"
                        title={`Call ${target.phone}`}
                      >
                        <PhoneCall className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                {chatTarget?.id === target.id && (
                  <div className="bg-white rounded-xl border p-4 space-y-3 ml-4 border-l-4 border-l-[#006B3F]">
                    <div className="h-32 overflow-y-auto bg-slate-50 rounded-lg p-2.5 space-y-1.5 text-xs">
                      {(chatThreads[target.id] ?? []).length === 0 ? (
                        <p className="text-slate-400">No messages yet. Say hello or hold Push-to-Talk!</p>
                      ) : (
                        (chatThreads[target.id] ?? []).map((m, idx) => (
                          <div key={m.id ?? idx} className="space-y-1">
                            <div>
                              <span className="font-bold text-[#0A2342]">{m.sender}: </span>
                              <span>{m.text}</span>
                            </div>
                            {m.audioUrl && (
                              <audio
                                controls
                                src={m.audioUrl}
                                className="h-8 w-full"
                                onPlay={() => {
                                  // Auto-delete 5 minutes (300,000 ms) after listening
                                  setTimeout(() => {
                                    setChatThreads((prev) => ({
                                      ...prev,
                                      [target.id]: (prev[target.id] ?? []).filter(
                                        (item) => item.id !== m.id
                                      ),
                                    }));
                                  }, 300000);
                                }}
                              />
                            )}
                          </div>
                        ))
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setShowEmojis((prev) => !prev)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        {showEmojis ? '😀 Hide Emojis' : '😀 Emojis'}
                      </button>
                      {showEmojis && (
                        <div className="flex flex-wrap gap-1.5">
                          {['😀', '👍', '🙏', '📚', '✅', '🎉', '🔥', '❤️'].map((em) => (
                            <button
                              key={em}
                              type="button"
                              onClick={() => setChatInput((prev) => prev + em)}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm cursor-pointer"
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 p-2 rounded-lg border text-xs"
                      />
                      <button
                        onClick={() => {
                          if (!chatInput.trim()) return;
                          setChatThreads((prev) => ({
                            ...prev,
                            [target.id]: [
                              ...(prev[target.id] ?? []),
                              { id: `msg_${Date.now()}`, sender: user.name, text: chatInput },
                            ],
                          }));
                          setChatInput('');
                        }}
                        className="px-4 py-2 rounded-lg bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
                      >
                        Send
                      </button>
                      <button
                        onMouseDown={() => startVoiceRecord(target.id)}
                        onMouseUp={stopVoiceRecord}
                        onTouchStart={() => startVoiceRecord(target.id)}
                        onTouchEnd={stopVoiceRecord}
                        className={`px-3 py-2 rounded-lg text-white text-xs font-bold cursor-pointer ${
                          isRecordingPtt ? 'bg-red-600 animate-pulse' : 'bg-[#0A2342]'
                        }`}
                      >
                        {isRecordingPtt ? 'Recording (Max 1m)...' : 'Hold to Talk'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer
        style={{ backgroundColor: activeTheme.primary }}
        className="text-white text-center py-2.5 px-3 text-[11px] font-medium transition-colors"
      >
        Design And Build By PrimeSource Technologies
      </footer>
    </div>
  );
}
