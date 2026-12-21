'use client';

import React, { useEffect, useState } from 'react';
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
import { authenticateUser, DEMO_USERS, LOGIN_ROLES } from '@/lib/auth';
import { calculateFinalCa, defaultCaComponents } from '@/lib/ca-calculator';
import { canStartChat } from '@/lib/chat-permissions';
import { exportCaExcel, exportCaPdf, exportCaWord } from '@/lib/exports';
import { AppUser, CaComponent, LoginRole } from '@/lib/types';
import { startAudioCall } from '@/lib/webrtc';

type View = 'dashboard' | 'qr' | 'ca' | 'chat';

export default function ClassTraKApp() {
  const [role, setRole] = useState<LoginRole>('Student');
  const [identifier, setIdentifier] = useState('UCC/2024/001');
  const [pin, setPin] = useState('S123');
  const [error, setError] = useState('');
  const [user, setUser] = useState<AppUser | null>(null);
  const [view, setView] = useState<View>('dashboard');

  // QR 3-second rotating token
  const [qrToken, setQrToken] = useState('CT-8821');
  const [insideHall, setInsideHall] = useState(true);
  const [scanMsg, setScanMsg] = useState('');

  // CA Calculator
  const [components, setComponents] = useState<CaComponent[]>(defaultCaComponents);
  const finalCa = calculateFinalCa(components);

  // Chat & WebRTC Audio Call
  const [chatTarget, setChatTarget] = useState<AppUser | null>(null);
  const [chatWarning, setChatWarning] = useState('');
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'connected' | 'ended'>('idle');
  const [endCallFn, setEndCallFn] = useState<(() => void) | null>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setQrToken(`CT-${Math.floor(1000 + Math.random() * 9000)}`);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const handleRoleChange = (r: LoginRole) => {
    setRole(r);
    setError('');
    if (r === 'Student') { setIdentifier('UCC/2024/001'); setPin('S123'); }
    else if (r === 'Lecturer') { setIdentifier('0550000004'); setPin('L123'); }
    else if (r === 'HOD') { setIdentifier('0550000002'); setPin('H123'); }
    else if (r === 'Dean of Faculty') { setIdentifier('0550000001'); setPin('D123'); }
    else { setIdentifier('0550000003'); setPin('A123'); }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const loggedIn = authenticateUser(role, identifier, pin);
    if (!loggedIn) {
      setError('Invalid credentials or 4-character alphanumeric PIN.');
      return;
    }
    setUser(loggedIn);
    setView('dashboard');
    setError('');
  };

  const handleLogout = () => {
    endCallFn?.();
    setUser(null);
    setView('dashboard');
    setChatTarget(null);
    setChatWarning('');
  };

  return (
    <div className="min-h-screen flex flex-col w-full bg-[#F5F7FA]">
      {/* Header */}
      <header className="bg-[#146B3A] text-white px-6 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          {user && view !== 'dashboard' && (
            <button
              onClick={() => setView('dashboard')}
              className="inline-flex items-center justify-center p-1.5 rounded-lg hover:bg-white/15 active:scale-95 transition cursor-pointer"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center border border-white/25 font-extrabold text-sm">
              CT
            </div>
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
                    : '1-to-1 Chats & Audio Call'}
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
              <div className="flex items-center justify-between mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#FFC72C]" />
                  {role} Portal
                </span>
                <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center font-extrabold text-xs">
                  CT
                </div>
              </div>
              <h1 className="text-2xl font-extrabold leading-tight">
                {role}
                <br />
                Login
              </h1>
              <p className="text-xs text-emerald-100 mt-1.5">
                Live classes, daily attendance &amp; CA oversight
              </p>
            </div>

            {/* White Form Card */}
            <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Select Role (5 Roles Only)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleRoleChange(e.target.value as LoginRole)}
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#146B3A]"
                  >
                    {LOGIN_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {role === 'Student' ? 'Index Number' : 'Phone Number'}
                  </label>
                  <input
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={role === 'Student' ? 'UCC/2024/001' : '0550000004'}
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
                  Login as {role}
                </button>
              </form>

              <div className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
                <span>Quick switch: </span>
                <button
                  type="button"
                  onClick={() => handleRoleChange(role === 'Student' ? 'Lecturer' : 'Student')}
                  className="text-[#146B3A] font-bold hover:underline cursor-pointer"
                >
                  Go to {role === 'Student' ? 'Lecturer' : 'Student'} Login
                </button>
              </div>
            </div>
          </div>
        ) : view === 'dashboard' ? (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#0A2342] text-white flex items-center justify-between">
              <div>
                <div className="font-bold text-lg">{user.name}</div>
                <div className="text-xs text-slate-300">
                  {user.indexNumber ?? user.phone} • {user.department ?? user.faculty}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FFC72C] text-[#0A2342] text-xs font-bold">
                {user.profileRole ?? user.loginRole}
              </span>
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
                onClick={() => setView('chat')}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left"
              >
                <MessageSquare className="w-6 h-6 text-[#006B3F]" />
                <div>
                  <div className="font-bold text-sm">1-to-1 Chats &amp; Live Audio Call</div>
                  <div className="text-xs text-slate-500">Role-enforced messaging + WebRTC</div>
                </div>
              </button>
            </div>
          </div>
        ) : view === 'qr' ? (
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border">
              <span className="text-sm font-semibold">GPS Inside Lecture Hall (50–100m)</span>
              <input
                type="checkbox"
                checked={insideHall}
                onChange={(e) => setInsideHall(e.target.checked)}
                className="w-5 h-5 accent-[#006B3F]"
              />
            </label>
            {!insideHall ? (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center gap-2">
                <ShieldAlert className="w-5 h-5" />
                GPS Outside Hall — Attendance blocked &amp; flagged.
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-black text-green-400 text-center font-mono text-3xl tracking-widest">
                {qrToken}
              </div>
            )}
            <button
              onClick={() =>
                setScanMsg(
                  insideHall
                    ? `Attendance marked for ${user.name} (${qrToken})`
                    : 'Rejected: Outside Hall'
                )
              }
              className="w-full py-3 rounded-lg bg-[#006B3F] text-white font-bold"
            >
              {user.loginRole === 'Lecturer' ? 'ACTIVE (3s ROTATION)' : 'SIMULATE QR SCAN'}
            </button>
            {scanMsg && <p className="text-sm font-bold text-[#0A2342]">{scanMsg}</p>}
          </div>
        ) : view === 'ca' ? (
          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-[#0A2342] text-white flex justify-between items-center">
              <span className="font-semibold">Final Live CA</span>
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

            {DEMO_USERS.filter((u) => u.id !== user.id).map((target) => {
              const perm = canStartChat(user, target);
              return (
                <div
                  key={target.id}
                  className="p-3 rounded-xl border flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-sm">{target.name}</div>
                    <div className="text-xs text-slate-500">
                      {target.profileRole ?? target.loginRole}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {perm.allowed ? (
                      <>
                        <button
                          onClick={() => {
                            setChatTarget(target);
                            setChatWarning('');
                          }}
                          className="p-2 rounded-lg bg-[#006B3F] text-white"
                          title="Open 1-to-1 Chat"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                        <button
                          onClick={async () => {
                            setChatTarget(target);
                            const end = await startAudioCall(target.name, setCallStatus);
                            setEndCallFn(() => end);
                          }}
                          className="p-2 rounded-lg bg-[#0A2342] text-white"
                          title="WebRTC Audio Call"
                        >
                          <PhoneCall className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setChatWarning(perm.reason ?? 'Blocked')}
                        className="p-2 rounded-lg bg-red-100 text-red-600"
                        title="Restricted"
                      >
                        <Lock className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#0A2342] text-white text-center py-2.5 px-3 text-[11px] font-medium">
        Design And Build By PrimeSource Technologies
      </footer>
    </div>
  );
}
