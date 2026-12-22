'use client';

import React, { useState } from 'react';
import { Lock, LogOut, ShieldCheck, Users } from 'lucide-react';
import { DEMO_USERS } from '@/lib/auth';
import { GHANA_UNIVERSITIES } from '@/lib/usted-data';
import { AppUser } from '@/lib/types';

export default function SuperAdminPortal() {
  const [adminId, setAdminId] = useState('SUPERADMIN');
  const [pin, setPin] = useState('SA99');
  const [error, setError] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [users, setUsers] = useState<AppUser[]>(DEMO_USERS);
  const [disabledIds, setDisabledIds] = useState<Record<string, boolean>>({});

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminId.trim().toUpperCase() === 'SUPERADMIN' && pin.trim().toUpperCase() === 'SA99') {
      setAuthenticated(true);
      setError('');
    } else {
      setError('Invalid Super Admin credentials.');
    }
  };

  const toggleLoginAccess = (id: string) => {
    setDisabledIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <header className="bg-[#0A2342] text-white px-6 py-4 flex items-center justify-between border-b-4 border-[#FFC72C]">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-[#FFC72C]" />
          <div>
            <div className="text-xs font-extrabold tracking-widest uppercase text-[#FFC72C]">
              ClassTraK • Backend Control
            </div>
            <div className="text-lg font-bold">Super Admin Portal</div>
          </div>
        </div>
        {authenticated && (
          <button
            onClick={() => setAuthenticated(false)}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#FFC72C] text-[#0A2342] px-4 py-2 rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        )}
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto p-6">
        {!authenticated ? (
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-lg border p-6 mt-8 space-y-4">
            <div className="flex items-center gap-2 text-[#0A2342]">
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
                className="w-full py-3 rounded-xl bg-[#0A2342] text-white font-bold text-sm cursor-pointer"
              >
                Access Super Admin Control
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-white border shadow-sm">
                <div className="text-xs font-bold text-slate-500">Total Accounts</div>
                <div className="text-2xl font-extrabold text-[#0A2342]">{users.length}</div>
              </div>
              <div className="p-4 rounded-xl bg-white border shadow-sm">
                <div className="text-xs font-bold text-slate-500">Universities Loaded</div>
                <div className="text-2xl font-extrabold text-[#146B3A]">
                  {GHANA_UNIVERSITIES.length}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-white border shadow-sm">
                <div className="text-xs font-bold text-slate-500">Suspended Logins</div>
                <div className="text-2xl font-extrabold text-red-600">
                  {Object.values(disabledIds).filter(Boolean).length}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border shadow-sm p-5 space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#0A2342]">
                <Users className="w-5 h-5" />
                <h2>All System Logins &amp; Accounts (Full Control)</h2>
              </div>
              <div className="divide-y">
                {users.map((u) => {
                  const isDisabled = Boolean(disabledIds[u.id]);
                  return (
                    <div
                      key={u.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-sm text-[#0A2342]">
                          {u.name} ({u.loginRole})
                        </div>
                        <div className="text-slate-500">
                          ID: {u.indexNumber ?? u.phone} • Status: {u.approvalStatus}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setUsers((prev) =>
                              prev.map((item) =>
                                item.id === u.id
                                  ? { ...item, approvalStatus: 'HOD Approved' }
                                  : item
                              )
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#146B3A] text-white font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => toggleLoginAccess(u.id)}
                          className={`px-3 py-1.5 rounded-lg text-white font-bold cursor-pointer ${
                            isDisabled ? 'bg-slate-600' : 'bg-red-600'
                          }`}
                        >
                          {isDisabled ? 'Enable Login' : 'Disable Login'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-[#0A2342] text-white text-center py-2.5 text-[11px] font-medium">
        Design And Build By PrimeSource Technologies • Super Admin
      </footer>
    </div>
  );
}
