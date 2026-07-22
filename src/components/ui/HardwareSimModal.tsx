'use client';

import { useEffect, useState, useRef } from 'react';
import { useUIStore } from '@/store/uiStore';
import { useCartStore } from '@/store/cartStore';
import { useAdminStore } from '@/store/adminStore';
import { MAX_CART_WEIGHT_LBS, HARDWARE_DELAYS } from '@/lib/constants';
import { CheckCircle2, AlertCircle, ScanLine, Scale, ShieldAlert, Key } from 'lucide-react';
import Button from './Button';
import { hardwareMock } from '@/services/hardwareMock';

type SimState = 'SCANNING' | 'WEIGHING' | 'SUCCESS' | 'ERROR';
type ErrorType = 'WEIGHT' | 'AGE' | null;

export default function HardwareSimModal() {
  const { isHardwareSimOpen, simProduct, closeHardwareSim } = useUIStore();
  const { addAlert } = useAdminStore();
  const [simState, setSimState] = useState<SimState>('SCANNING');
  const [errorMsg, setErrorMsg] = useState('');
  const [errorType, setErrorType] = useState<ErrorType>(null);
  
  // Exception Handling states
  const [isCallingStaff, setIsCallingStaff] = useState(false);
  const [showOverrideUi, setShowOverrideUi] = useState(false);
  const [staffCode, setStaffCode] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isHardwareSimOpen || !simProduct) {
      setSimState('SCANNING');
      setErrorMsg('');
      setErrorType(null);
      setIsCallingStaff(false);
      setShowOverrideUi(false);
      setStaffCode('');
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    let isMounted = true;

    const runSimulation = async () => {
      // 1. Scanning Phase
      setSimState('SCANNING');
      await new Promise(resolve => setTimeout(resolve, HARDWARE_DELAYS.SCANNER || 800));
      if (!isMounted) return;

      // Special Check: Age restriction
      if (simProduct.category?.includes('cồn') || simProduct.name.toLowerCase().includes('bia')) {
        setSimState('ERROR');
        setErrorType('AGE');
        setErrorMsg('Sản phẩm yêu cầu xác minh độ tuổi (>=18).');
        return; // Dừng lại chờ override
      }

      // 2. Weighing Phase
      setSimState('WEIGHING');
      await new Promise(resolve => setTimeout(resolve, HARDWARE_DELAYS.WEIGHT_SCALE || 1500));
      if (!isMounted) return;

      // Anti-theft checks (US-12, US-14)
      if (simProduct.anomaly === 'WEIGHT_MISMATCH_5') {
        setSimState('ERROR');
        setErrorType('WEIGHT');
        setErrorMsg('Khối lượng không khớp (>5% sai số). Vui lòng quét lại');
        hardwareMock.playError();
        return;
      }
      if (simProduct.anomaly === 'WEIGHT_MISMATCH_EXTREME') {
        setSimState('ERROR');
        setErrorType('WEIGHT');
        setErrorMsg('Sản phẩm không hợp lệ (Phát hiện tráo nhãn mác)');
        hardwareMock.playError();
        return;
      }

      // 3. Validation
      const currentWeight = useCartStore.getState().session.totalWeight || 0;
      const productWeight = simProduct.weight || 0.5;

      if (currentWeight + productWeight > MAX_CART_WEIGHT_LBS) {
        setSimState('ERROR');
        setErrorType('WEIGHT');
        setErrorMsg(`Quá tải trọng. Giỏ hàng tối đa ${MAX_CART_WEIGHT_LBS} lbs.`);
        
        // Auto close after 5s if user doesn't call staff
        timerRef.current = setTimeout(() => {
          if (isMounted && !useUIStore.getState().isProcessing) {
             useUIStore.getState().closeHardwareSim();
          }
        }, 5000);
        return;
      }

      // 4. Success Phase
      setSimState('SUCCESS');
      
      useCartStore.getState().addItem({
        ...simProduct,
        barcode: simProduct.barcode || `MOCK-${simProduct.id}`,
      });

      timerRef.current = setTimeout(() => {
        if (isMounted) useUIStore.getState().closeHardwareSim();
      }, 1500);
    };

    runSimulation();

    return () => {
      isMounted = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isHardwareSimOpen, simProduct]); // only run once per open

  const handleCallStaff = () => {
    setIsCallingStaff(true);
    if (timerRef.current) clearTimeout(timerRef.current); // Stop auto-close
    
    // Fire alert to admin dashboard
    addAlert({
      cartId: 'CART-001',
      message: errorType === 'AGE' ? `Khách hàng cần xác minh độ tuổi mua ${simProduct?.name}` : 'Xe đẩy báo quá tải trọng!',
      type: errorType === 'AGE' ? 'AGE_RESTRICTED' : 'WEIGHT_ERROR',
    });
  };

  const handleOverride = () => {
    if (staffCode === '1234' || staffCode.toLowerCase() === 'admin') {
      // Override success
      setShowOverrideUi(false);
      setSimState('SUCCESS');
      
      useCartStore.getState().addItem({
        ...simProduct,
        barcode: simProduct.barcode || `MOCK-${simProduct.id}`,
      });

      setTimeout(() => {
        closeHardwareSim();
      }, 1500);
    } else {
      alert('Mã nhân viên không hợp lệ!');
    }
  };

  if (!isHardwareSimOpen || !simProduct) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl flex flex-col relative animate-in zoom-in-95 duration-200">
        
        <div className="p-6 flex flex-col items-center text-center">
          {/* Animated Graphic Area */}
          <div className="w-32 h-32 rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden shadow-inner border bg-slate-50 border-slate-100">
            
            {/* The Product Graphic */}
            <div className="z-10 transition-transform duration-500 scale-110">
              {simProduct.emoji ? (
                <span className="text-6xl drop-shadow-md">{simProduct.emoji}</span>
              ) : simProduct.imageUrl ? (
                <img src={simProduct.imageUrl} alt="Product" className="w-24 h-24 object-cover rounded-xl shadow-md" />
              ) : (
                <span className="text-4xl">📦</span>
              )}
            </div>

            {simState === 'SCANNING' && (
              <div className="absolute inset-0 z-20">
                <div className="w-full h-full border-4 border-green-500/30 rounded-2xl relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-green-500 animate-scan-line shadow-[0_0_8px_#22c55e]"></div>
                </div>
              </div>
            )}

            {simState === 'WEIGHING' && (
              <div className="absolute inset-0 z-20 bg-slate-900/10 flex items-center justify-center backdrop-blur-[1px]">
                <Scale className="w-10 h-10 text-slate-700 animate-pulse drop-shadow-md" />
              </div>
            )}
            
            {simState === 'SUCCESS' && (
              <div className="absolute inset-0 z-20 bg-green-500/20 flex items-center justify-center backdrop-blur-[2px]">
                <CheckCircle2 className="w-12 h-12 text-green-600 animate-bounce drop-shadow-lg" />
              </div>
            )}
            
            {simState === 'ERROR' && (
              <div className="absolute inset-0 z-20 bg-white/40 flex items-center justify-center backdrop-blur-[2px]">
                {errorType === 'AGE' ? (
                  <ShieldAlert className="w-12 h-12 text-amber-500 animate-pulse drop-shadow-lg" />
                ) : (
                  <AlertCircle className="w-12 h-12 text-rose-500 animate-pulse drop-shadow-lg" />
                )}
              </div>
            )}
          </div>

          {/* Status Text */}
          <div className="min-h-[4rem] w-full">
            <h3 className="text-lg font-bold text-slate-800 mb-1 line-clamp-1">{simProduct.name}</h3>
            
            {simState === 'SCANNING' && (
              <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
                <ScanLine className="w-4 h-4 animate-pulse" /> Đang quét mã vạch...
              </div>
            )}
            
            {simState === 'WEIGHING' && (
              <div className="flex flex-col items-center justify-center gap-1 text-amber-600 font-medium text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
                  Vui lòng bỏ vào xe để cân...
                </div>
                <span className="text-xs text-slate-500 font-normal">Đợi cân ổn định (1.5s)</span>
              </div>
            )}
            
            {simState === 'SUCCESS' && (
              <div className="flex items-center justify-center gap-2 text-green-600 font-medium">
                Đã thêm vào giỏ hàng!
              </div>
            )}
            
            {simState === 'ERROR' && !showOverrideUi && (
              <div className="flex flex-col items-center">
                <div className={`flex items-center gap-2 mb-1 font-medium ${errorType === 'AGE' ? 'text-amber-600' : 'text-rose-600'}`}>
                   {errorType === 'AGE' ? 'Cần xác thực' : 'Bị từ chối'}
                </div>
                <span className="text-sm text-slate-600 mb-4">{errorMsg}</span>
                
                {isCallingStaff ? (
                  <div className="text-blue-600 bg-blue-50 px-4 py-2 rounded-lg text-sm font-medium animate-pulse w-full">
                    Đã gửi tín hiệu. Nhân viên đang đến!
                  </div>
                ) : (
                  <div className="flex gap-2 w-full">
                    <Button variant="secondary" className="flex-1 text-sm py-1" onClick={closeHardwareSim}>
                      Hủy bỏ
                    </Button>
                    <Button variant="primary" className="flex-1 text-sm py-1 !bg-amber-500 hover:!bg-amber-600" onClick={handleCallStaff}>
                      Gọi hỗ trợ
                    </Button>
                  </div>
                )}
                
                {/* Secret trigger for Staff to open Override UI */}
                <button 
                  onClick={() => setShowOverrideUi(true)}
                  className="mt-4 text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
                >
                  <Key className="w-3 h-3" /> Giao diện NV
                </button>
              </div>
            )}
            
            {/* Override UI for Staff */}
            {simState === 'ERROR' && showOverrideUi && (
              <div className="flex flex-col items-center w-full bg-slate-50 p-4 rounded-xl border border-slate-200 mt-2">
                <h4 className="text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Xác thực nhân viên</h4>
                <input 
                  type="password"
                  placeholder="Mã NV (vd: admin)..."
                  className="w-full text-center px-3 py-2 border border-slate-300 rounded-lg mb-3 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={staffCode}
                  onChange={e => setStaffCode(e.target.value)}
                  autoFocus
                />
                <div className="flex gap-2 w-full">
                  <Button variant="secondary" className="flex-1 text-sm py-1" onClick={() => setShowOverrideUi(false)}>
                    Đóng
                  </Button>
                  <Button variant="primary" className="flex-1 text-sm py-1" onClick={handleOverride}>
                    Mở Khóa
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-100">
          <div 
            className={`h-full transition-all duration-300 ease-out ${
              simState === 'ERROR' ? (errorType === 'AGE' ? 'bg-amber-500' : 'bg-rose-500') : 'bg-green-500'
            }`}
            style={{ 
              width: simState === 'SCANNING' ? '33%' : 
                     simState === 'WEIGHING' ? '66%' : 
                     '100%' 
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}
