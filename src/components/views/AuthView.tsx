'use client';

import { useState, useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useCartStore } from '@/store/cartStore';
import { ViewState } from '@/lib/constants';
import Button from '@/components/ui/Button';
import { ArrowLeft, Phone, ShieldCheck, Mail, Lock, User as UserIcon } from 'lucide-react';

export default function AuthView() {
  const { setActiveView, isProcessing, setProcessing } = useUIStore();
  const { setSessionMode, setCurrentUser } = useCartStore();
  
  // Tabs: 'otp', 'password', 'register'
  const [authMode, setAuthMode] = useState<'otp' | 'password' | 'register'>('otp');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    otp: ''
  });
  
  const [errorMsg, setErrorMsg] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    if (lockoutTime && Date.now() < lockoutTime) {
      const remaining = Math.ceil((lockoutTime - Date.now()) / 1000);
      if (remaining > 0) {
        const timer = setTimeout(() => setLockoutTime(lockoutTime), 1000); // Trigger re-render
        return () => clearTimeout(timer);
      } else {
        setLockoutTime(null);
        setOtpAttempts(0);
      }
    }
  }, [lockoutTime]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleSendOTP = () => {
    // Validate VN Phone: 10 digits, starts with 0
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    if (!phoneRegex.test(formData.phone)) {
      setErrorMsg('Số điện thoại không hợp lệ (Cần 10 số, định dạng VN).');
      return;
    }

    if (lockoutTime && Date.now() < lockoutTime) {
      const remaining = Math.ceil((lockoutTime - Date.now()) / 60000);
      setErrorMsg(`Tạm khóa đăng nhập. Vui lòng thử lại sau ${remaining} phút.`);
      return;
    }

    setProcessing(true);
    // Simulate sending OTP
    setTimeout(() => {
      setOtpSent(true);
      setCountdown(60);
      setProcessing(false);
      setErrorMsg('');
      alert('Mã OTP mô phỏng là: 123456'); // For testing
    }, 1000);
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutTime && Date.now() < lockoutTime) {
      setErrorMsg('Tài khoản đang bị tạm khóa.');
      return;
    }

    if (formData.otp !== '123456') { // Mock validation
      const newAttempts = otpAttempts + 1;
      setOtpAttempts(newAttempts);
      if (newAttempts >= 3) {
        setLockoutTime(Date.now() + 5 * 60 * 1000); // Lock for 5 mins
        setErrorMsg('Nhập sai quá 3 lần. Tạm khóa trong 5 phút.');
        setOtpSent(false); // Reset flow
      } else {
        setErrorMsg(`Sai mã OTP. Bạn còn ${3 - newAttempts} lần thử.`);
      }
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'LOGGED_IN', phone: formData.phone })
      });
      const data = await res.json();

      if (res.ok && data.user) {
        setSessionMode('LOGGED_IN', data.user.id);
        setCurrentUser(data.user);
        setActiveView(ViewState.MEMBER_DASHBOARD);
      } else {
        setErrorMsg(data.error || 'Đăng nhập thất bại.');
      }
    } catch (err) {
      setErrorMsg('Lỗi kết nối máy chủ.');
    } finally {
      setProcessing(false);
    }
  };

  const handlePasswordAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const endpoint = authMode === 'password' ? '/api/auth/session' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authMode === 'password' ? { 
          mode: 'LOGGED_IN', email: formData.email, password: formData.password 
        } : formData)
      });
      const data = await res.json();

      if (res.ok && data.user) {
        setSessionMode('LOGGED_IN', data.user.id);
        setCurrentUser(data.user);
        setActiveView(ViewState.MEMBER_DASHBOARD);
      } else {
        setErrorMsg(data.error || (authMode === 'password' ? 'Sai email hoặc mật khẩu.' : 'Đăng ký thất bại.'));
      }
    } catch (err) {
      setErrorMsg('Lỗi kết nối máy chủ.');
    } finally {
      setProcessing(false);
    }
  };

  const isLocked = lockoutTime !== null && Date.now() < lockoutTime;

  return (
    <div className="relative flex flex-col items-center justify-center h-full text-center px-8 bg-slate-50 overflow-hidden">
      <button 
        onClick={() => setActiveView(ViewState.WELCOME)}
        className="absolute top-8 left-8 flex items-center text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-5 h-5 mr-2" /> Quay lại
      </button>

      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-lg border border-slate-200">
        <h2 className="text-3xl font-bold text-slate-900 mb-6">Đăng Nhập</h2>
        
        {/* Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
          <button 
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${authMode === 'otp' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => { setAuthMode('otp'); setErrorMsg(''); }}
          >
            SĐT & OTP
          </button>
          <button 
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${authMode === 'password' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => { setAuthMode('password'); setErrorMsg(''); }}
          >
            Email
          </button>
          <button 
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${authMode === 'register' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => { setAuthMode('register'); setErrorMsg(''); }}
          >
            Đăng ký
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200">
            {errorMsg}
          </div>
        )}

        {authMode === 'otp' ? (
          <form onSubmit={handleVerifyOTP} className="space-y-4 text-left">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Số điện thoại</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="tel" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={otpSent || isLocked}
                    className="pl-10 w-full rounded-xl border border-slate-300 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-slate-100 disabled:text-slate-500"
                    placeholder="0912345678" 
                  />
                </div>
                {!otpSent && (
                  <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={handleSendOTP}
                    disabled={isProcessing || isLocked || !formData.phone}
                    className="whitespace-nowrap bg-slate-100 hover:bg-slate-200 text-slate-700 px-4"
                  >
                    Nhận OTP
                  </Button>
                )}
              </div>
            </div>

            {otpSent && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mã xác nhận (OTP)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ShieldCheck className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="text" 
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    maxLength={6}
                    disabled={isLocked}
                    className="pl-10 w-full rounded-xl border border-slate-300 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-slate-100"
                    placeholder="Nhập 6 số OTP" 
                  />
                </div>
                <div className="flex justify-between items-center mt-2 text-sm text-slate-500">
                  {countdown > 0 ? (
                    <span>Gửi lại mã sau {countdown}s</span>
                  ) : (
                    <button type="button" onClick={handleSendOTP} className="text-green-600 hover:underline" disabled={isLocked}>
                      Gửi lại OTP
                    </button>
                  )}
                </div>
                
                <Button 
                  variant="primary" 
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white mt-4 py-4 shadow-md" 
                  disabled={isProcessing || formData.otp.length < 6 || isLocked}
                >
                  {isProcessing ? 'Đang xử lý...' : 'Xác nhận Đăng Nhập'}
                </Button>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handlePasswordAuth} className="space-y-4 text-left">
            {authMode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Họ và tên</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-slate-400" />
                  </div>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="pl-10 w-full rounded-xl border border-slate-300 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Nguyễn Văn A" 
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="pl-10 w-full rounded-xl border border-slate-300 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="email@example.com" 
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="pl-10 w-full rounded-xl border border-slate-300 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="••••••••" 
                />
              </div>
            </div>

            <Button 
              variant="primary" 
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white mt-6 py-4 shadow-md" 
              disabled={isProcessing}
            >
              {isProcessing ? 'Đang xử lý...' : (authMode === 'register' ? 'Đăng Ký' : 'Đăng Nhập')}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
