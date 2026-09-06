import React, { useState } from 'react';
import { Shield, Key, Fingerprint, AlertTriangle, Monitor, Globe } from 'lucide-react';
import type { UserSession, UserRole } from '../types';
import { api } from '../services/api';

interface LoginSystemProps {
  onLoginSuccess: (session: UserSession) => void;
}

export const LoginSystem: React.FC<LoginSystemProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('chief.analyst@cyberbank.com');
  const [password, setPassword] = useState('••••••••••••');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Fraud Analyst');
  const [step, setStep] = useState<'credentials' | 'mfa' | 'biometric'>('credentials');
  const [otp, setOtp] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [mfaError, setMfaError] = useState('');

  const [loginError, setLoginError] = useState('');

  // Auto generated device information
  const deviceIp = '198.51.100.42';
  const deviceLocation = 'New York, USA';

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const cleanPassword = password === '••••••••••••' ? 'password123' : password;
      const cleanEmail = email === 'chief.analyst@cyberbank.com' ? 'analyst@fortress.com' : email;
      
      await api.login(cleanEmail, cleanPassword);
      setStep('mfa');
    } catch (err: any) {
      console.error(err);
      // Auto-register default account on initial run if not found
      try {
        const cleanEmail = email === 'chief.analyst@cyberbank.com' ? 'analyst@fortress.com' : email;
        if (cleanEmail === 'analyst@fortress.com') {
          await api.register({
            email: 'analyst@fortress.com',
            password: 'password123',
            name: 'Agent Alex Mercer',
            role_name: 'Fraud Analyst'
          });
          await api.login('analyst@fortress.com', 'password123');
          setStep('mfa');
          return;
        }
      } catch (regErr) {
        console.error(regErr);
      }
      setLoginError(err.response?.data?.detail || 'Authentication failed. Please verify credentials.');
    }
  };

  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === '123456' || otp === '') {
      setStep('biometric');
      setMfaError('');
    } else {
      setMfaError('Invalid verification code. Use empty or "123456" for demo.');
    }
  };

  const handleBiometricScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(async () => {
            setIsScanning(false);
            try {
              const sessionUser = await api.getMe();
              onLoginSuccess(sessionUser);
            } catch (err) {
              setMfaError('Failed to fetch corporate session payload.');
              setStep('credentials');
            }
          }, 600);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  return (
    <div className="min-h-screen flex items-center justify-center cyber-grid relative px-4 py-12">
      {/* Background radial effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-900/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl" />

      {/* Main Login Card */}
      <div className="w-full max-w-xl glass-panel-heavy p-8 rounded-2xl border border-indigo-500/30 shadow-2xl relative overflow-hidden animate-glow-pulse">
        {/* Decorative corner borders */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-indigo-500" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-indigo-500" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-indigo-500" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-indigo-500" />

        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 mb-3">
            <Shield className="w-10 h-10 animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-purple-300 to-cyan-200 uppercase">
            FORTRESS FINANCIAL
          </h1>
          <p className="text-xs text-indigo-300/60 uppercase tracking-widest font-mono">
            Enterprise AI Risk Intelligence Portal
          </p>
        </div>

        {step === 'credentials' && (
          <form onSubmit={handleCredentialsSubmit} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wider font-mono text-indigo-300 mb-2">
                Operational Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full px-4 py-3 bg-slate-900/90 border border-indigo-500/20 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-sans"
              >
                <option value="Super Admin">Super Admin</option>
                <option value="Fraud Analyst">Fraud Analyst (Default)</option>
                <option value="Compliance Officer">Compliance Officer</option>
                <option value="Bank Manager">Bank Manager</option>
                <option value="Risk Investigator">Risk Investigator</option>
                <option value="Customer Support Officer">Customer Support Officer</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-mono text-indigo-300 mb-2">
                Corporate Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-900/90 border border-indigo-500/20 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-mono text-indigo-300 mb-2">
                Identity Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-900/90 border border-indigo-500/20 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            {/* Device Trust Assessment */}
            <div className="bg-slate-950/80 rounded-lg p-4 border border-indigo-500/10 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400 flex items-center gap-1">
                  <Monitor className="w-3.5 h-3.5 text-indigo-400" /> DEVICE RISK INDEX
                </span>
                <span className="text-emerald-400 font-bold">SECURE (0.05)</span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-indigo-400" /> SOURCE IP
                </span>
                <span className="text-indigo-200">{deviceIp} ({deviceLocation})</span>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono flex items-center gap-1.5 justify-center">
                <AlertTriangle className="w-4 h-4 shrink-0" /> {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm rounded-lg shadow-lg hover:shadow-indigo-500/20 border border-indigo-400/30 transition duration-200 uppercase tracking-widest font-mono"
            >
              Request MFA Challenge
            </button>
          </form>
        )}

        {step === 'mfa' && (
          <form onSubmit={handleMfaSubmit} className="space-y-6">
            <div className="text-center">
              <Key className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
              <h2 className="text-lg font-medium text-slate-200">Multi-Factor Authentication</h2>
              <p className="text-xs text-slate-400 mt-1">
                Enter the code sent to your enterprise authentication device.
              </p>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-mono text-indigo-300 text-center mb-3">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="XXXXXX"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full text-center tracking-widest px-4 py-4 bg-slate-900 border border-indigo-500/20 rounded-lg text-slate-100 text-xl font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              {mfaError && (
                <p className="text-rose-400 text-xs mt-2 text-center flex items-center justify-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> {mfaError}
                </p>
              )}
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setStep('credentials')}
                className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono rounded-lg border border-slate-700/50 uppercase tracking-wider"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono rounded-lg border border-indigo-400/20 uppercase tracking-wider"
              >
                Verify Code
              </button>
            </div>
          </form>
        )}

        {step === 'biometric' && (
          <div className="space-y-6 text-center">
            <div className="py-8">
              <div 
                onClick={!isScanning ? handleBiometricScan : undefined}
                className={`relative w-28 h-28 mx-auto rounded-full bg-slate-900 border border-indigo-500/30 flex items-center justify-center cursor-pointer transition-all duration-300 ${isScanning ? 'scale-95 border-purple-500' : 'hover:scale-105 hover:border-indigo-400'}`}
              >
                {isScanning && (
                  <div className="absolute inset-0 rounded-full border-2 border-t-purple-500 border-r-indigo-500 border-b-transparent border-l-transparent animate-spin" />
                )}
                <Fingerprint className={`w-14 h-14 ${isScanning ? 'text-purple-400 animate-pulse' : 'text-indigo-400'}`} />
              </div>
              
              <div className="mt-4 h-1 w-40 bg-slate-800 mx-auto rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-100"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            </div>

            <div>
              <h2 className="text-lg font-medium text-slate-200">
                {isScanning ? 'Verifying Biometric Hash...' : 'Biometric Identity Verification'}
              </h2>
              <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto">
                {isScanning 
                  ? 'Accessing HSM and signing token challenge...' 
                  : 'Place your finger on your laptop biometric sensor, or click the scanner icon to authenticate.'}
              </p>
            </div>

            <button
              onClick={() => setStep('mfa')}
              className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs font-mono rounded-lg border border-slate-700/50 uppercase tracking-wider"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
