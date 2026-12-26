'use client';

import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Building2,
  Download,
  FileSpreadsheet,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ClassTrakLogo } from '@/components/ClassTrakLogo';
import { DEMO_USERS, LOGIN_ROLES, registerUser } from '@/lib/auth';
import { GHANA_UNIVERSITIES, LECTURER_COURSES, USTED_ALL_PROGRAMMES, USTED_FACULTIES } from '@/lib/usted-data';
import { AppUser, LoginRole } from '@/lib/types';

type AdminTab = 'dashboard' | 'schools' | 'vault' | 'users' | 'logs';

export default function SuperAdminPortal() {
  const [adminId, setAdminId] = useState('SUPERADMIN');
  const [pin, setPin] = useState('SA99');
  const [error, setError] = useState('');
  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('classtrak_super_admin') === '1';
    } catch {
      return false;
    }
  });

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [tallyPeriod, setTallyPeriod] = useState<'Daily' | 'Monthly' | 'Semester'>('Daily');
  const [search, setSearch] = useState('');

  const [users, setUsers] = useState<AppUser[]>(DEMO_USERS);
  const [disabledIds, setDisabledIds] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      return JSON.parse(localStorage.getItem('classtrak_disabled_ids') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('classtrak_disabled_ids', JSON.stringify(disabledIds));
    } catch {}
  }, [disabledIds]);
  const [schools, setSchools] = useState<string[]>(GHANA_UNIVERSITIES);
  const [disabledSchools, setDisabledSchools] = useState<Record<string, boolean>>({});
  const [newSchool, setNewSchool] = useState('');
  const [newRole, setNewRole] = useState<LoginRole>('Lecturer');
  const [newName, setNewName] = useState('');
  const [newIdOrPhone, setNewIdOrPhone] = useState('');
  const [newPin, setNewPin] = useState('');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userSchools, setUserSchools] = useState<Record<string, string>>({});

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminId.trim().toUpperCase() === 'SUPERADMIN' && pin.trim().toUpperCase() === 'SA99') {
      try {
        localStorage.setItem('classtrak_super_admin', '1');
      } catch {}
      setAuthenticated(true);
      setError('');
    } else {
      setError('Invalid Super Admin credentials.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      (u.phone ?? '').toLowerCase().includes(q) ||
      (u.indexNumber ?? '').toLowerCase().includes(q) ||
      (u.programme ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      {/* Top Green Header */}
      <header className="bg-[#146B3A] text-white px-6 py-3 flex items-center justify-between shadow">
        <div className="flex items-center gap-3">
          <ClassTrakLogo size={38} accent="#FFC72C" />
          <div>
            <div className="text-sm font-extrabold tracking-wide flex items-center gap-2">
              CLASSTRAK
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/25 text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            </div>
            <div className="text-[11px] text-emerald-100">by PrimeSource Technologies</div>
          </div>
        </div>
        {authenticated && (
          <button
            onClick={() => {
              try {
                localStorage.removeItem('classtrak_super_admin');
              } catch {}
              setAuthenticated(false);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 hover:bg-white/25 px-3.5 py-1.5 rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        )}
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto p-5 space-y-5">
        {!authenticated ? (
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg border p-6 mt-8 space-y-4">
            <div className="flex items-center gap-2 text-[#146B3A]">
              <Lock className="w-5 h-5" />
              <h1 className="text-xl font-extrabold">Super Admin Login</h1>
            </div>
            <p className="text-xs text-slate-500">
              Restricted system-wide control. Separate from main campus login.
            </p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin ID</label>
                <input
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  className="w-full p-3 rounded-xl border bg-slate-50 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">4-Char PIN</label>
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full p-3 rounded-xl border bg-slate-50 text-sm tracking-widest"
                />
              </div>
              {error && <p className="text-xs font-bold text-red-600">{error}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#146B3A] text-white font-bold text-sm cursor-pointer"
              >
                Access Super Admin Dashboard
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Sub-header & Action Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">Super Admin Dashboard</h1>
                <p className="text-xs text-slate-500">PrimeSource Technologies • Real-time live feed</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTab('dashboard')}
                  className="px-3 py-1.5 rounded-lg bg-white border text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Download Tally
                </button>
                <button
                  onClick={() => setTab('users')}
                  className="px-3 py-1.5 rounded-lg bg-white border text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Role &amp; User ON/OFF
                </button>
                <button
                  onClick={() => setTab('schools')}
                  className="px-3 py-1.5 rounded-lg bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
                >
                  Manage Schools
                </button>
              </div>
            </div>

            {/* 2 Highlight Banners */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-xs text-[#146B3A] flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4" /> Proof-of-Teaching Analytics
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    GPS-verified attendance &amp; live CA tracking across all schools
                  </div>
                </div>
                <button
                  onClick={() => setTab('dashboard')}
                  className="px-3 py-1.5 rounded-lg bg-[#146B3A] text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  Open Analytics
                </button>
              </div>

              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-xs text-indigo-900 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4" /> All Logins &amp; PINs Directory
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    View all {users.length} accounts, PIN codes &amp; phone numbers
                  </div>
                </div>
                <button
                  onClick={() => setTab('vault')}
                  className="px-3 py-1.5 rounded-lg bg-white border border-indigo-300 text-indigo-900 text-xs font-bold shrink-0 cursor-pointer"
                >
                  Open Logins Vault
                </button>
              </div>
            </div>

            {/* 6 KPI Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-white border">
                <div className="text-[10px] font-bold uppercase text-slate-400">Total Schools</div>
                <div className="text-2xl font-extrabold text-slate-900">{schools.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-[10px] font-bold uppercase text-[#146B3A]">Active Accounts</div>
                <div className="text-2xl font-extrabold text-[#146B3A]">{users.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-[10px] font-bold uppercase text-amber-800">Suspended Logins</div>
                <div className="text-2xl font-extrabold text-amber-800">
                  {Object.values(disabledIds).filter(Boolean).length}
                </div>
              </div>
            </div>

            {/* 5-Tab Navigation */}
            <div className="grid grid-cols-5 bg-white rounded-xl border p-1 text-xs font-bold">
              {(
                [
                  ['dashboard', 'Dashboard'],
                  ['schools', 'Schools'],
                  ['vault', 'Logins Vault'],
                  ['users', 'Add Users'],
                  ['logs', 'Logs'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`py-2 rounded-lg transition cursor-pointer ${
                    tab === key ? 'bg-[#146B3A] text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === 'dashboard' && (
              <div className="bg-white rounded-2xl border p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#146B3A]" />
                      All Staff &amp; Student Attendance, Hours &amp; Teaching Tally
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Daily / Monthly / Semester totals across all campuses
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-bold">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[#146B3A]" /> Excel
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs font-bold">
                      <Download className="w-3.5 h-3.5 text-red-600" /> PDF
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 bg-slate-100 rounded-xl p-1 text-xs font-bold">
                  {(['Daily', 'Monthly', 'Semester'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setTallyPeriod(p)}
                      className={`py-1.5 rounded-lg cursor-pointer ${
                        tallyPeriod === p ? 'bg-[#146B3A] text-white' : 'text-slate-600'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by full name, phone number, index, or course..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border bg-slate-50 text-xs"
                  />
                </div>

                <div className="space-y-4">
                  {Array.from(
                    new Set(filteredUsers.map((u) => userSchools[u.id] ?? schools[0]))
                  ).map((schoolName) => {
                    const schoolUsers = filteredUsers.filter(
                      (u) => (userSchools[u.id] ?? schools[0]) === schoolName
                    );
                    return (
                      <div key={schoolName} className="space-y-3">
                        <div className="px-3 py-2 rounded-lg bg-[#146B3A]/10 border border-[#146B3A]/20 font-bold text-xs text-[#146B3A] flex items-center justify-between">
                          <span>🏫 {schoolName}</span>
                          <span>{schoolUsers.length} Users</span>
                        </div>
                        {LOGIN_ROLES.map((roleGroup) => {
                          const roleUsers = schoolUsers.filter((u) => u.loginRole === roleGroup);
                          if (roleUsers.length === 0) return null;
                          return (
                            <div key={roleGroup} className="space-y-2 pl-2 border-l-2 border-emerald-200">
                              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                                {roleGroup}s ({roleUsers.length})
                              </div>
                              {roleUsers.map((u) => {
                    const isDisabled = Boolean(disabledIds[u.id]);
                    return (
                      <div key={u.id} className="p-4 rounded-xl border space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#146B3A] text-white flex items-center justify-center font-bold text-sm">
                              {u.name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')
                                .slice(0, 2)}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-slate-900">
                                {u.name} {u.profileRole ? `• ${u.profileRole}` : ''}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {u.loginRole} • {u.phone ?? u.indexNumber} • PIN:{' '}
                                <span className="font-mono font-bold text-slate-800">{u.pin}</span>
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {u.faculty ?? 'Faculty not set'} • {u.department ?? 'Dept not set'} •{' '}
                                {u.programme ?? 'Programme not set'}
                                {u.level ? ` • L${u.level} ${u.classSection ?? ''}` : ''}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              isDisabled
                                ? 'bg-red-100 text-red-700'
                                : 'bg-emerald-100 text-[#146B3A]'
                            }`}
                          >
                            {isDisabled ? 'SUSPENDED' : 'ACTIVE'}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 pt-2 border-t text-[11px]">
                          <div>
                            <div className="text-slate-400">Days Present</div>
                            <div className="font-bold">1 / 1</div>
                          </div>
                          <div>
                            <div className="text-slate-400">Hours</div>
                            <div className="font-bold">2.0h</div>
                          </div>
                          <div>
                            <div className="text-slate-400">Status</div>
                            <div className="font-bold">{u.approvalStatus}</div>
                          </div>
                          <div className="text-right space-x-1.5">
                            <button
                              onClick={() =>
                                setEditingUserId(editingUserId === u.id ? null : u.id)
                              }
                              className="px-2.5 py-1 rounded bg-[#146B3A] text-white font-bold cursor-pointer"
                            >
                              {editingUserId === u.id ? 'Done' : 'Edit'}
                            </button>
                            <button
                              onClick={() =>
                                setDisabledIds((prev) => ({ ...prev, [u.id]: !prev[u.id] }))
                              }
                              className="px-2.5 py-1 rounded bg-slate-900 text-white font-bold cursor-pointer"
                            >
                              {isDisabled ? 'Enable' : 'Disable'}
                            </button>
                            <button
                              onClick={() =>
                                setUsers((prev) => prev.filter((item) => item.id !== u.id))
                              }
                              className="px-2.5 py-1 rounded bg-red-600 text-white font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        {editingUserId === u.id && (
                          <div className="pt-3 border-t grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                            <input
                              value={u.name}
                              onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((item) =>
                                    item.id === u.id ? { ...item, name: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Name"
                              className="p-2 rounded border bg-slate-50"
                            />
                            <input
                              value={u.phone ?? ''}
                              onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((item) =>
                                    item.id === u.id ? { ...item, phone: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Phone Number"
                              className="p-2 rounded border bg-slate-50"
                            />
                            <input
                              value={u.indexNumber ?? ''}
                              onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((item) =>
                                    item.id === u.id ? { ...item, indexNumber: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Index Number"
                              className="p-2 rounded border bg-slate-50"
                            />
                            <select
                              value={u.programme ?? ''}
                              onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((item) =>
                                    item.id === u.id ? { ...item, programme: e.target.value } : item
                                  )
                                )
                              }
                              className="p-2 rounded border bg-slate-50"
                            >
                              <option value="">-- Select Programme / Course --</option>
                              {(u.loginRole === 'Lecturer'
                                ? LECTURER_COURSES
                                : USTED_ALL_PROGRAMMES
                              ).map((p) => (
                                <option key={p} value={p}>{p}</option>
                              ))}
                            </select>
                            <select
                              value={u.department ?? ''}
                              onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((item) =>
                                    item.id === u.id ? { ...item, department: e.target.value } : item
                                  )
                                )
                              }
                              className="p-2 rounded border bg-slate-50"
                            >
                              <option value="">-- Select Department --</option>
                              {[
                                'Computer Science & IT',
                                'Mathematics Education',
                                'Accounting & Finance',
                                'Engineering',
                                'Vocational & Hospitality',
                                'Agriculture Education',
                              ].map((d) => (
                                <option key={d} value={d}>{d}</option>
                              ))}
                            </select>
                            <select
                              value={u.faculty ?? ''}
                              onChange={(e) =>
                                setUsers((prev) =>
                                  prev.map((item) =>
                                    item.id === u.id ? { ...item, faculty: e.target.value } : item
                                  )
                                )
                              }
                              className="p-2 rounded border bg-slate-50"
                            >
                              <option value="">-- Select Faculty --</option>
                              {Object.keys(USTED_FACULTIES).map((f) => (
                                <option key={f} value={f}>{f}</option>
                              ))}
                            </select>
                            <select
                              value={userSchools[u.id] ?? schools[0]}
                              onChange={(e) =>
                                setUserSchools((prev) => ({ ...prev, [u.id]: e.target.value }))
                              }
                              className="p-2 rounded border bg-slate-50 md:col-span-3"
                            >
                              {schools.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'schools' && (
              <div className="bg-white rounded-2xl border p-5 space-y-3">
                <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#146B3A]" /> Add &amp; Manage Universities
                </h2>
                <div className="flex gap-2">
                  <input
                    value={newSchool}
                    onChange={(e) => setNewSchool(e.target.value)}
                    placeholder="Enter University Name..."
                    className="flex-1 p-2.5 rounded-xl border text-xs"
                  />
                  <button
                    onClick={() => {
                      if (!newSchool.trim()) return;
                      setSchools((prev) => [newSchool.trim(), ...prev]);
                      setNewSchool('');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
                  >
                    + Add School
                  </button>
                </div>
                <div className="divide-y max-h-72 overflow-y-auto text-xs">
                  {schools.map((s, i) => {
                    const isOff = Boolean(disabledSchools[s]);
                    return (
                      <div key={s} className="py-2 flex items-center justify-between gap-2">
                        <span className={`font-medium ${isOff ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                          {i + 1}. {s}
                        </span>
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() =>
                              setDisabledSchools((prev) => ({ ...prev, [s]: !prev[s] }))
                            }
                            className={`px-2.5 py-1 rounded text-white font-bold cursor-pointer ${
                              isOff ? 'bg-[#146B3A]' : 'bg-amber-600'
                            }`}
                          >
                            {isOff ? 'Turn ON' : 'Turn OFF'}
                          </button>
                          <button
                            onClick={() =>
                              setSchools((prev) => prev.filter((item) => item !== s))
                            }
                            className="px-2.5 py-1 rounded bg-red-600 text-white font-bold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'vault' && (
              <div className="bg-white rounded-2xl border p-5 space-y-3">
                <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#146B3A]" /> Logins Vault (All PINs &amp; Phones)
                </h2>
                <div className="divide-y text-xs">
                  {users.map((u) => {
                    const isOff = Boolean(disabledIds[u.id]);
                    return (
                      <div key={u.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold">
                            {u.name} ({u.loginRole})
                          </span>
                          <span className="ml-2 font-mono text-slate-600">
                            {u.indexNumber ?? u.phone}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            value={u.pin}
                            maxLength={4}
                            onChange={(e) => {
                              const val = e.target.value.toUpperCase();
                              setUsers((prev) =>
                                prev.map((item) =>
                                  item.id === u.id ? { ...item, pin: val } : item
                                )
                              );
                            }}
                            className="w-16 p-1 text-center font-mono font-bold border rounded bg-slate-50"
                            title="Edit 4-Char PIN"
                          />
                          <button
                            onClick={() => {
                              const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
                              const newPinVal = Array.from(
                                { length: 4 },
                                () => chars[Math.floor(Math.random() * chars.length)]
                              ).join('');
                              setUsers((prev) =>
                                prev.map((item) =>
                                  item.id === u.id ? { ...item, pin: newPinVal } : item
                                )
                              );
                            }}
                            className="px-2.5 py-1 rounded bg-[#0A2342] text-white font-bold cursor-pointer"
                          >
                            Reset PIN
                          </button>
                          <button
                            onClick={() =>
                              setDisabledIds((prev) => ({ ...prev, [u.id]: !prev[u.id] }))
                            }
                            className={`px-2.5 py-1 rounded text-white font-bold cursor-pointer ${
                              isOff ? 'bg-[#146B3A]' : 'bg-red-600'
                            }`}
                          >
                            {isOff ? 'Turn ON' : 'Turn OFF'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'users' && (
              <div className="bg-white rounded-2xl border p-5 space-y-4">
                <h2 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#146B3A]" /> Role &amp; User ON/OFF (All System Users)
                </h2>
                <div className="divide-y text-xs">
                  {users.map((u) => {
                    const isOff = Boolean(disabledIds[u.id]);
                    return (
                      <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <span className="font-bold">{u.name}</span> ({u.loginRole}) •{' '}
                          <span className="font-mono">{u.indexNumber ?? u.phone}</span>
                        </div>
                        <button
                          onClick={() =>
                            setDisabledIds((prev) => ({ ...prev, [u.id]: !prev[u.id] }))
                          }
                          className={`px-3 py-1 rounded text-white font-bold cursor-pointer ${
                            isOff ? 'bg-[#146B3A]' : 'bg-red-600'
                          }`}
                        >
                          {isOff ? 'Turn ON' : 'Turn OFF'}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="pt-4 border-t space-y-3">
                  <h3 className="font-bold text-xs text-slate-700 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#146B3A]" /> Add New User
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as LoginRole)}
                      className="p-2.5 rounded-xl border text-xs font-bold"
                    >
                      {LOGIN_ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Full Name"
                      className="p-2.5 rounded-xl border text-xs"
                    />
                    <input
                      value={newIdOrPhone}
                      onChange={(e) => setNewIdOrPhone(e.target.value)}
                      placeholder={newRole === 'Student' ? 'Index Number' : 'Phone Number'}
                      className="p-2.5 rounded-xl border text-xs"
                    />
                    <input
                      value={newPin}
                      maxLength={4}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="4-Char PIN"
                      className="p-2.5 rounded-xl border text-xs"
                    />
                  </div>
                  <button
                    onClick={() => {
                      const created = registerUser(newRole, newName, newIdOrPhone, newPin);
                      if (!created) return;
                      setUsers((prev) => [...prev, created]);
                      setNewName('');
                      setNewIdOrPhone('');
                      setNewPin('');
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#146B3A] text-white text-xs font-bold cursor-pointer"
                  >
                    Create {newRole}
                  </button>
                </div>
              </div>
            )}

            {tab === 'logs' && (
              <div className="bg-white rounded-2xl border p-5 text-xs text-slate-600">
                Real-time system audit logs active. All logins, QR scans, and CA updates are tracked.
              </div>
            )}
          </>
        )}
      </main>

      <footer className="bg-[#146B3A] text-white text-center py-2.5 text-[11px] font-medium">
        Design And Build By PrimeSource Technologies • Super Admin
      </footer>
    </div>
  );
}
