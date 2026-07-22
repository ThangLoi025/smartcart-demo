'use client';

import { X, Info, ShieldCheck, Heart, Plus } from 'lucide-react';
import Button from './Button';
import { Product } from '@/types';
import { useCartStore } from '@/store/cartStore';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductDetailModal({ product, isOpen, onClose }: ProductDetailModalProps) {
  const { addItem } = useCartStore();

  if (!isOpen || !product) return null;

  const handleAddToCart = () => {
    try {
      addItem(product);
      // Optional: show a small toast
      onClose();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 flex justify-between items-center border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800">Chi tiết sản phẩm</h2>
          <button 
            onClick={onClose}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <div className="flex flex-col items-center mb-6">
            <div className="w-32 h-32 bg-slate-100 rounded-2xl flex items-center justify-center mb-4 text-6xl drop-shadow-md">
              {(product as any).emoji || "📦"}
            </div>
            <h3 className="text-xl font-bold text-slate-900 text-center">{product.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{product.category}</p>
            <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(product.price)}</p>
          </div>

          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
              <h4 className="flex items-center gap-2 text-blue-800 font-semibold mb-2">
                <Info className="w-5 h-5" />
                Thông tin dinh dưỡng
              </h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Năng lượng: 120 kcal</li>
                <li>• Đạm: 3g</li>
                <li>• Chất béo: 2g</li>
                <li>• Khối lượng: {product.weight} lbs</li>
              </ul>
            </div>

            <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
              <h4 className="flex items-center gap-2 text-green-800 font-semibold mb-2">
                <ShieldCheck className="w-5 h-5" />
                Chứng nhận chất lượng
              </h4>
              <p className="text-sm text-green-700">Đạt chuẩn VietGAP, an toàn cho sức khỏe gia đình.</p>
            </div>
          </div>

          {/* Cross Selling */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <h4 className="text-slate-800 font-bold mb-3 flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500" />
              Thường mua cùng
            </h4>
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-2xl">🥚</div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Trứng Gà Tươi V.Food</p>
                  <p className="text-xs text-green-600 font-bold">32.000 ₫</p>
                </div>
              </div>
              <button className="w-8 h-8 rounded-full bg-white border border-slate-300 text-slate-600 flex items-center justify-center hover:border-green-600 hover:text-green-600 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex gap-3">
          <Button variant="secondary" className="flex-1 border-slate-300" onClick={onClose}>
            Đóng
          </Button>
          <Button variant="primary" className="flex-1 !bg-green-600 hover:!bg-green-700" onClick={handleAddToCart}>
            Thêm vào giỏ
          </Button>
        </div>
      </div>
    </div>
  );
}
