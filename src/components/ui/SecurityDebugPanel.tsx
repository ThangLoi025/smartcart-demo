'use client';

import { useState } from 'react';
import { Bug, X, AlertTriangle } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useAdminStore } from '@/store/adminStore';
import { mockProducts } from '@/lib/mockData';

export default function SecurityDebugPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const { openHardwareSim } = useUIStore();
  const { addAlert } = useAdminStore();

  const triggerUS12 = () => {
    // US-12: Sai số lượng (chênh lệch 5%)
    // Trigger HardwareSimModal with an anomaly flag
    const product = mockProducts[0];
    openHardwareSim({
      ...product,
      anomaly: 'WEIGHT_MISMATCH_5', // slight mismatch
    });
    setIsOpen(false);
  };

  const triggerUS13 = () => {
    // US-13: Trộm bỏ thêm đồ không quét
    // Trigger global alert
    addAlert({
      cartId: 'CART-001',
      type: 'WEIGHT_ERROR',
      message: 'CẢNH BÁO: Phát hiện vật thể lạ trong xe. Vui lòng lấy ra!',
    });
    // In actual implementation, this would show a full-screen red warning on the cart UI
    alert('US-13 Triggered: Phát hiện vật thể lạ. Vui lòng lấy ra');
    setIsOpen(false);
  };

  const triggerUS14 = () => {
    // US-14: Tráo nhãn mác (Extreme mismatch)
    const product = mockProducts[1]; // Phô mai 200g
    openHardwareSim({
      ...product,
      anomaly: 'WEIGHT_MISMATCH_EXTREME', // huge mismatch
    });
    setIsOpen(false);
  };

  const triggerUS15 = () => {
    // US-15: Auto wheel lock
    addAlert({
      cartId: 'CART-001',
      type: 'SECURITY_LOCK',
      message: 'Xe đã bị khóa bánh do di chuyển ra khỏi ranh giới cửa hàng.',
    });
    alert('US-15 Triggered: Khóa bánh xe kích hoạt!');
    setIsOpen(false);
  };

  const triggerUS16 = () => {
    // US-16: Random Verification at Checkout
    window.dispatchEvent(new Event('force-us16'));
    alert('US-16 Active: Lần checkout tiếp theo sẽ bị kiểm tra ngẫu nhiên.');
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-slate-900 text-white p-3 rounded-full shadow-2xl hover:scale-105 transition-transform z-50 flex items-center gap-2"
        title="Debug / Demo Triggers"
      >
        <Bug className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-72 bg-white rounded-xl shadow-2xl border border-rose-200 z-50 overflow-hidden animate-in slide-in-from-bottom-4">
      <div className="bg-rose-50 px-4 py-3 border-b border-rose-100 flex justify-between items-center">
        <h3 className="font-bold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Edge Cases
        </h3>
        <button onClick={() => setIsOpen(false)} className="text-rose-500 hover:text-rose-700">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-2 flex flex-col gap-2">
        <button onClick={triggerUS12} className="text-left px-3 py-2 text-sm hover:bg-slate-50 rounded text-slate-700 border border-slate-100">
          <span className="font-bold block text-slate-900">US-12: Sai khối lượng nhỏ</span>
          Quét sp nhưng cân lệch {'>'}5%
        </button>
        <button onClick={triggerUS14} className="text-left px-3 py-2 text-sm hover:bg-slate-50 rounded text-slate-700 border border-slate-100">
          <span className="font-bold block text-slate-900">US-14: Tráo nhãn mác</span>
          Quét sp 0.2kg nhưng bỏ vào 2kg
        </button>
        <button onClick={triggerUS13} className="text-left px-3 py-2 text-sm hover:bg-slate-50 rounded text-slate-700 border border-slate-100">
          <span className="font-bold block text-slate-900">US-13: Trộm đồ</span>
          Bỏ đồ vào không quét mã
        </button>
        <button onClick={triggerUS15} className="text-left px-3 py-2 text-sm hover:bg-slate-50 rounded text-slate-700 border border-slate-100">
          <span className="font-bold block text-slate-900">US-15: Khóa bánh xe</span>
          Mang xe ra khỏi siêu thị
        </button>
        <button onClick={triggerUS16} className="text-left px-3 py-2 text-sm hover:bg-slate-50 rounded text-slate-700 border border-slate-100">
          <span className="font-bold block text-slate-900">US-16: Kiểm tra ngẫu nhiên</span>
          Kích hoạt lúc thanh toán
        </button>
      </div>
    </div>
  );
}
