import { create } from 'zustand';
import { ViewState } from '@/lib/constants';

interface UIState {
  activeView: ViewState;
  isProcessing: boolean;
  isScannerModalOpen: boolean;
  
  isHardwareSimOpen: boolean;
  simProduct: any | null;

  setActiveView: (view: ViewState) => void;
  setProcessing: (status: boolean) => void;
  setScannerModalOpen: (isOpen: boolean) => void;
  openHardwareSim: (product: any) => void;
  closeHardwareSim: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeView: ViewState.WELCOME,
  isProcessing: false,
  isScannerModalOpen: false,
  
  isHardwareSimOpen: false,
  simProduct: null,

  setActiveView: (view) => set({ activeView: view }),
  setProcessing: (status) => set({ isProcessing: status }),
  setScannerModalOpen: (isOpen) => set({ isScannerModalOpen: isOpen }),
  
  openHardwareSim: (product) => set({ isHardwareSimOpen: true, simProduct: product }),
  closeHardwareSim: () => set({ isHardwareSimOpen: false, simProduct: null }),
}));
