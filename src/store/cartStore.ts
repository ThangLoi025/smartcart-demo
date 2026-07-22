import { create } from 'zustand';
import { CartSession, Product, User } from '@/types';
import { MAX_CART_WEIGHT_LBS } from '@/lib/constants';

interface CartState {
  session: CartSession;
  currentUser: User | null;
  setSessionMode: (mode: 'GUEST' | 'LOGGED_IN', userId?: string) => void;
  setCurrentUser: (user: User | null) => void;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  applyVoucher: (voucher: Voucher) => void;
  removeVoucher: () => void;
  clearSession: () => void;
}

import { mockProducts } from '@/lib/mockData';
import { Voucher } from '@/types';

const initialSession: CartSession = {
  sessionId: '',
  status: 'GUEST',
  userId: null,
  items: [mockProducts[0], mockProducts[1]],
  totalAmount: mockProducts[0].price + mockProducts[1].price,
  totalWeight: mockProducts[0].weight + mockProducts[1].weight,
  activeVoucher: null,
  discountAmount: 0,
};

// Helper function to recalculate totals including promos & vouchers
const recalculateTotals = (items: Product[], activeVoucher?: Voucher | null) => {
  let subtotal = 0;
  let totalWeight = 0;
  let discountAmount = 0;

  // Track quantities for combo logic
  const quantities: Record<string, number> = {};

  items.forEach(item => {
    subtotal += item.price;
    totalWeight += item.weight;
    quantities[item.id] = (quantities[item.id] || 0) + 1;
  });

  // Combo BR_PROMO_01: Mua 2 giảm 10% cho item 102 (Mì Hảo Hảo) or mockProducts[0]
  // Let's use mockProducts[0].id for combo
  const promoTargetId = mockProducts[0].id;
  if (quantities[promoTargetId] >= 2) {
    const pairs = Math.floor(quantities[promoTargetId] / 2);
    // Giảm 10,000 VND cho mỗi cặp
    discountAmount += pairs * 10000;
  }

  // Voucher Logic
  if (activeVoucher) {
    discountAmount += activeVoucher.discountAmount;
  }

  // Ensure total isn't negative
  const totalAmount = Math.max(0, subtotal - discountAmount);

  return { totalAmount, totalWeight, discountAmount };
};

export const useCartStore = create<CartState>((set, get) => ({
  session: initialSession,
  currentUser: null,

  setCurrentUser: (user) => set({ currentUser: user }),

  setSessionMode: (mode, userId) => {
    const sessionId = Math.random().toString(36).substring(2, 15);
    set({
      session: {
        ...initialSession,
        sessionId,
        status: mode,
        userId: mode === 'LOGGED_IN' ? (userId ?? null) : null,
      },
    });
  },

  addItem: (product) => {
    const { session } = get();
    
    if (session.totalWeight + product.weight > MAX_CART_WEIGHT_LBS) {
      throw new Error(`Vượt quá giới hạn trọng lượng! Không thể thêm ${product.name}. Tối đa ${MAX_CART_WEIGHT_LBS} lbs.`);
    }

    const newItems = [...session.items, product];
    const totals = recalculateTotals(newItems, session.activeVoucher);

    set({
      session: {
        ...session,
        items: newItems,
        ...totals
      },
    });
  },

  removeItem: (productId) => {
    const { session } = get();
    const index = session.items.findIndex(item => item.id === productId);
    
    if (index === -1) return;
    
    const newItems = [...session.items];
    newItems.splice(index, 1);
    
    const totals = recalculateTotals(newItems, session.activeVoucher);

    set({
      session: {
        ...session,
        items: newItems,
        ...totals
      },
    });
  },

  applyVoucher: (voucher) => {
    const { session } = get();
    // BR: Guest mode strictly isolates points/vouchers
    if (session.status === 'GUEST') {
      alert('Vui lòng đăng nhập để sử dụng mã giảm giá!');
      return;
    }
    
    const totals = recalculateTotals(session.items, voucher);
    set({
      session: {
        ...session,
        activeVoucher: voucher,
        ...totals
      }
    });
  },

  removeVoucher: () => {
    const { session } = get();
    const totals = recalculateTotals(session.items, null);
    set({
      session: {
        ...session,
        activeVoucher: null,
        ...totals
      }
    });
  },

  clearSession: () => {
    set({ session: initialSession, currentUser: null });
  },
}));
