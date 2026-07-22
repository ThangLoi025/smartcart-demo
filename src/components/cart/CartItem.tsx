'use client';

import { useState } from 'react';
import { Product } from '@/types';
import { useCartStore } from '@/store/cartStore';
import { Trash2, Minus, Plus } from 'lucide-react';
import { hardwareMock } from '@/services/hardwareMock';
import { useUIStore } from '@/store/uiStore';

interface Props {
  item: Product;
  quantity: number;
}

export default function CartItem({ item, quantity }: Props) {
  const { removeItem, addItem } = useCartStore();
  const { setProcessing } = useUIStore();
  const [isRemoving, setIsRemoving] = useState(false);
  const [removeTimeout, setRemoveTimeout] = useState<NodeJS.Timeout | null>(null);

  const formattedPrice = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(item.price * quantity);

  const handleInitiateRemove = () => {
    setIsRemoving(true);
    // US-18: wait 10 seconds for user to remove item physically
    const timeout = setTimeout(() => {
      setIsRemoving(false);
      alert(`Hủy lệnh xóa: Đã quá 10 giây không lấy ${item.name} ra khỏi xe.`);
    }, 10000);
    setRemoveTimeout(timeout);
  };

  const handleSimulatePhysicalRemove = async () => {
    if (removeTimeout) clearTimeout(removeTimeout);
    setProcessing(true);
    
    // Simulate scale weight change
    await hardwareMock.simulateWeightScale(item.weight);
    
    removeItem(item.id);
    hardwareMock.playBeep();
    
    setIsRemoving(false);
    setProcessing(false);
  };

  const handleSimulatePhysicalAdd = async () => {
    setProcessing(true);
    await hardwareMock.simulateWeightScale(item.weight);
    addItem(item);
    hardwareMock.playBeep();
    setProcessing(false);
  };

  return (
    <div className="flex flex-col p-4 bg-white group hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 relative">
      <div className="flex items-start">
        <div className="w-12 h-12 bg-slate-50 rounded mr-4 flex-shrink-0 flex items-center justify-center overflow-hidden border border-slate-200">
          {item.emoji ? (
            <span className="text-2xl drop-shadow-sm">{item.emoji}</span>
          ) : item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl">🛒</span>
          )}
        </div>
        
        <div className="flex-1 min-w-0 pr-4">
          <h3 className="text-sm font-semibold text-slate-800 leading-snug">{item.name}</h3>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 font-medium">
            <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)} / cái</span>
          </div>
        </div>
        
        <div className="flex flex-col items-end justify-between h-full">
          <span className="text-sm font-bold text-slate-900">{formattedPrice}</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100/50">
        <div className="flex items-center gap-3 bg-slate-100 rounded-lg p-1 border border-slate-200">
          <button onClick={handleInitiateRemove} className="p-1 text-slate-600 hover:bg-white hover:text-rose-500 hover:shadow-sm rounded transition-all" aria-label="Giảm">
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-semibold text-slate-800 text-sm min-w-[1rem] text-center">{quantity}</span>
          <button onClick={handleSimulatePhysicalAdd} className="p-1 text-slate-600 hover:bg-white hover:text-green-600 hover:shadow-sm rounded transition-all" aria-label="Tăng">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        <button
          onClick={handleInitiateRemove}
          className="text-slate-400 hover:text-rose-500 transition-colors p-1.5 text-sm flex items-center gap-1 font-medium"
        >
          <Trash2 className="w-4 h-4" /> Xóa
        </button>
      </div>

      {isRemoving && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-4 border border-rose-200 rounded-lg">
          <p className="text-rose-600 font-medium text-center text-sm mb-3">
            Vui lòng lấy <span className="font-bold">{item.name}</span> ra khỏi xe...
          </p>
          <div className="flex gap-2 w-full">
            <button 
              onClick={() => {
                if (removeTimeout) clearTimeout(removeTimeout);
                setIsRemoving(false);
              }}
              className="flex-1 py-1.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-md hover:bg-slate-200"
            >
              Hủy
            </button>
            <button 
              onClick={handleSimulatePhysicalRemove}
              className="flex-1 py-1.5 bg-rose-500 text-white text-xs font-semibold rounded-md hover:bg-rose-600 animate-pulse"
            >
              Đã lấy ra
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
