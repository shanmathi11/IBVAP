import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RoleBadge } from '../components/common/RoleBadge';
import { Shield, Camera, Cpu, Brain, Send, Lock, ArrowRight } from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login } = useApp();
  const [operatorId, setOperatorId] = useState('OP-4821');
  const [password, setPassword] = useState('••••••••••••');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operatorId || !password) {
      setError('Please provide valid administrator credentials.');
      return;
    }
    login(operatorId, password);
  };

  return (
    <div className="min-h-screen w-screen bg-[#F5F7FA] flex items-center justify-center p-6 select-none">
      <div className="bg-[#FFFFFF] border border-[#D9E0E7] rounded-xl shadow-xl max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        {/* Left Branding Side */}
        <div className="bg-[#245B8A] text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 opacity-10 pointer-events-none">
            <Shield className="w-64 h-64 text-white" />
          </div>

          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white text-[#245B8A] p-2 rounded-lg shadow-sm">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-black text-2xl tracking-wider font-mono">IBVAP</h1>
                <p className="text-[10px] font-bold tracking-widest text-slate-200 uppercase">
                  INTELLIGENT BORDER VIDEO ANALYTICS PLATFORM
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-100 font-medium leading-relaxed mb-6">
              AI-assisted situational awareness and incident response platform for continuous border surveillance and security operations.
            </p>

            {/* Workflow Diagram matching Prompt #7 */}
            <div className="bg-white/10 backdrop-blur-xs rounded-lg p-4 border border-white/20 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Core Autonomous Workflow:
              </div>
              <div className="flex items-center justify-between text-xs text-white font-semibold font-mono">
                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 bg-white/20 rounded-md"><Camera className="w-4 h-4" /></div>
                  <span className="text-[10px]">Cameras</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 bg-white/20 rounded-md"><Cpu className="w-4 h-4" /></div>
                  <span className="text-[10px]">AI Engine</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 bg-white/20 rounded-md"><Brain className="w-4 h-4" /></div>
                  <span className="text-[10px]">Intelligence</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300" />
                <div className="flex flex-col items-center gap-1">
                  <div className="p-2 bg-white/20 rounded-md"><Send className="w-4 h-4 text-emerald-300" /></div>
                  <span className="text-[10px]">Response</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-300 mt-8 border-t border-white/20 pt-4">
            Authorized Defense & Border Security Personnel Only. All access attempts are cryptographically logged and audited.
          </div>
        </div>

        {/* Right Login Form Side */}
        <div className="p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#172033]">Secure Operator Sign In</h2>
              <RoleBadge />
            </div>

            {error && (
              <div className="mb-4 bg-[#C0393B]/10 border border-[#C0393B]/30 text-[#C0393B] p-3 rounded text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#172033] mb-1.5">
                  OPERATOR / ADMIN ID
                </label>
                <input
                  type="text"
                  value={operatorId}
                  onChange={e => setOperatorId(e.target.value)}
                  className="w-full text-xs font-mono p-3 bg-[#F5F7FA] border border-[#D9E0E7] rounded-md focus:outline-none focus:border-[#245B8A] focus:bg-white"
                  placeholder="OP-4821"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172033] mb-1.5">
                  PASSWORD
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full text-xs p-3 bg-[#F5F7FA] border border-[#D9E0E7] rounded-md focus:outline-none focus:border-[#245B8A] focus:bg-white"
                  placeholder="••••••••••••"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-[#667085]">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={e => setRemember(e.target.checked)}
                    className="rounded border-[#D9E0E7] text-[#245B8A]"
                  />
                  <span>Remember this workstation</span>
                </label>
                <span className="text-[#245B8A] font-semibold">Single Admin Access</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#245B8A] hover:bg-[#1d4970] text-white font-bold text-xs rounded-md shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" /> SIGN IN TO IBVAP COMMAND
              </button>
            </form>
          </div>

          <div className="text-center text-[11px] text-[#667085] mt-6 border-t border-[#EEF2F6] pt-4">
            <p className="font-semibold text-[#172033]">Authorized personnel only.</p>
            <p>All access is logged and audited under System Security Policy.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
