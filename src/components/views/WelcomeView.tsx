'use client';

import { useState, useEffect } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useCartStore } from '@/store/cartStore';
import { useAdminStore } from '@/store/adminStore';
import { ViewState } from '@/lib/constants';
import Button from '@/components/ui/Button';
import { QrCode, UserCircle2, X, Smartphone } from 'lucide-react';

export default function WelcomeView() {
  const { setActiveView, isProcessing, setProcessing } = useUIStore();
  const { setSessionMode, setCurrentUser } = useCartStore();
  
  const { campaigns, activeCampaignId } = useAdminStore();
  const [showBanner, setShowBanner] = useState(false);
  
  const activeCampaign = campaigns.find(c => c.id === activeCampaignId && c.status === 'ACTIVE');

  useEffect(() => {
    if (activeCampaign) {
      setShowBanner(true);
    }
  }, [activeCampaign]);

  const handleGuestLogin = () => {
    setSessionMode('GUEST');
    setActiveView(ViewState.SCANNER); // Move to scanning phase
  };

  const handleAuthNavigation = () => {
    setActiveView(ViewState.AUTH);
  };

  const handleSimulateQRScan = async () => {
    setProcessing(true);
    // Simulate API delay 1s for hardware scan
    setTimeout(async () => {
      try {
        const res = await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'LOGGED_IN', email: 'user@example.com' }) // Mock QR payload resolving to user
        });
        const data = await res.json();

        if (res.ok && data.user) {
          setSessionMode('LOGGED_IN', data.user.id);
          setCurrentUser(data.user);
          setActiveView(ViewState.MEMBER_DASHBOARD);
        } else {
          alert('Mã QR không hợp lệ, vui lòng thử lại.');
        }
      } catch (err) {
        alert('Lỗi kết nối máy chủ. Vui lòng chuyển sang Chế độ Ẩn danh (Guest Mode).');
      } finally {
        setProcessing(false);
      }
    }, 1000);
  };

  return (
    <div className="relative flex flex-col items-center justify-center h-full text-center px-8 overflow-hidden">
      {/* Banner Quảng Cáo (Digital Signage) */}
      {showBanner && activeCampaign && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col">
          <div className="flex-1 relative">
            <img 
              src={activeCampaign.imageUrl} 
              alt={activeCampaign.name} 
              className="w-full h-full object-cover opacity-90"
            />
            {/* Overlay to encourage tapping */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-12">
               <h1 className="text-4xl font-bold text-white mb-4 drop-shadow-md">{activeCampaign.name}</h1>
               <p className="text-xl text-white/90 mb-8 drop-shadow">Chạm vào màn hình để bắt đầu mua sắm cùng SmartCart</p>
               <Button 
                 variant="primary" 
                 size="lg" 
                 className="w-64 mx-auto bg-white text-slate-900 hover:bg-slate-100 shadow-xl"
                 onClick={() => setShowBanner(false)}
               >
                 Bắt đầu ngay
               </Button>
            </div>
          </div>
          <button 
            onClick={() => setShowBanner(false)}
            className="absolute top-6 right-6 w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      )}

      {/* Giao diện Đăng nhập / Chọn chế độ gốc */}
      <div className={`transition-all duration-700 ${showBanner && activeCampaign ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}>
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500 mb-4 tracking-tight">
            Chào mừng đến với SmartCart
          </h1>
          <p className="text-xl text-slate-600">Quét mã vạch, theo dõi tổng tiền, mua sắm tiện lợi.</p>
        </div>

        <div className="grid grid-cols-2 gap-8 w-full max-w-4xl">
          <div className="flex flex-col items-center p-8 bg-white rounded-3xl border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all shadow-sm">
            <UserCircle2 className="w-16 h-16 text-slate-400 mb-6" />
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">Mua sắm ẩn danh</h2>
            <p className="text-slate-500 mb-8 text-center text-sm">Bắt đầu quét sản phẩm ngay. Không cần tài khoản.</p>
            <Button variant="secondary" size="lg" className="w-full bg-slate-100 text-slate-900 hover:bg-slate-200" onClick={handleGuestLogin} disabled={isProcessing}>
              Bắt đầu mua sắm
            </Button>
          </div>

          <div className="flex flex-col items-center p-8 bg-green-50 rounded-3xl border border-green-200 hover:border-green-300 transition-all shadow-sm hover:shadow-lg">
            <div className="flex gap-4 mb-6">
              <QrCode className="w-16 h-16 text-green-600" />
              <Smartphone className="w-16 h-16 text-green-500" />
            </div>
            <h2 className="text-2xl font-semibold text-green-700 mb-2">Thành viên SmartCart</h2>
            <p className="text-green-800/70 mb-8 text-center text-sm">Quét mã QR từ App hoặc đăng nhập bằng SĐT để tích điểm.</p>
            
            <div className="flex flex-col w-full gap-3">
              <Button variant="primary" size="lg" className="w-full shadow-md bg-green-600 hover:bg-green-700 text-white" onClick={handleSimulateQRScan} disabled={isProcessing}>
                {isProcessing ? 'Đang xử lý...' : 'Quét mã QR từ App'}
              </Button>
              <Button variant="secondary" size="md" className="w-full bg-green-100 hover:bg-green-200 text-green-800" onClick={handleAuthNavigation} disabled={isProcessing}>
                Đăng nhập bằng SĐT / Mật khẩu
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
