import { create } from 'zustand';
import { ViewState } from '@/lib/constants';
import { Product } from '@/types';

interface UIState {
  activeView: ViewState;
  isProcessing: boolean;
  isScannerModalOpen: boolean;
  
  isHardwareSimOpen: boolean;
  simProduct: any | null;
  
  navigationTarget: Product | null;
  language: 'VN' | 'EN';

  setActiveView: (view: ViewState) => void;
  setProcessing: (status: boolean) => void;
  setScannerModalOpen: (isOpen: boolean) => void;
  openHardwareSim: (product: any) => void;
  closeHardwareSim: () => void;
  navigateToProduct: (product: Product | null) => void;
  setLanguage: (lang: 'VN' | 'EN') => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeView: ViewState.WELCOME,
  isProcessing: false,
  isScannerModalOpen: false,
  
  isHardwareSimOpen: false,
  simProduct: null,
  
  navigationTarget: null,
  language: 'VN',

  setActiveView: (view) => set({ activeView: view }),
  setProcessing: (status) => set({ isProcessing: status }),
  setScannerModalOpen: (isOpen) => set({ isScannerModalOpen: isOpen }),
  
  openHardwareSim: (product) => set({ isHardwareSimOpen: true, simProduct: product }),
  closeHardwareSim: () => set({ isHardwareSimOpen: false, simProduct: null }),
  
  navigateToProduct: (product) => set({ navigationTarget: product, activeView: product ? ViewState.MAP : ViewState.MAP }),
  setLanguage: (lang) => set({ language: lang }),
}));
