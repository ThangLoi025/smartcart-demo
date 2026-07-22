import { useState } from 'react';
import { hardwareMock } from '@/services/hardwareMock';
import { useCartStore } from '@/store/cartStore';
import { useUIStore } from '@/store/uiStore';
import { mockProducts } from '@/lib/mockData';
import { Product } from '@/types';

export function useCamera() {
  const { addItem } = useCartStore();
  const { setProcessing } = useUIStore();
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'DETECTING' | 'CONFIRMING' | 'ERROR'>('IDLE');
  const [detectedProduct, setDetectedProduct] = useState<Product | null>(null);
  const [candidates, setCandidates] = useState<Product[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const simulateObjectDrop = async () => {
    setIsOpen(true);
    setStatus('DETECTING');
    setProcessing(true);
    
    try {
      const result = await hardwareMock.simulateCameraDetection();
      
      if (result.accuracy > 0.95 && result.productId) {
        // High accuracy
        const product = mockProducts.find(p => p.id === result.productId);
        if (product) {
          // US-08 Check if fresh food
          if (product.category === 'Hoa quả tươi' || product.category === 'Rau củ') {
             // wait 1.5s for stability
             await hardwareMock.simulateWeightScale(product.weight);
          } else {
             await hardwareMock.simulateWeightScale(product.weight);
          }
          addItem(product);
          hardwareMock.playBeep();
          setDetectedProduct(product);
          setStatus('IDLE');
          setTimeout(() => setIsOpen(false), 1500);
        }
      } else if (result.accuracy >= 0.70 && result.candidates) {
        // Medium accuracy, show candidates
        const foundCandidates = mockProducts.filter(p => result.candidates?.includes(p.id));
        setCandidates(foundCandidates);
        setStatus('CONFIRMING');
      } else {
        // Low accuracy
        hardwareMock.playError();
        setErrorMsg('Vui lòng quét mã vạch thủ công');
        setStatus('ERROR');
        
        // Use text-to-speech for voice alert (US-07 requirement: Hệ thống phát voice yêu cầu)
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance('Vui lòng quét mã vạch thủ công');
          utterance.lang = 'vi-VN';
          window.speechSynthesis.speak(utterance);
        }
        
        setTimeout(() => {
          setIsOpen(false);
          setStatus('IDLE');
        }, 3000);
      }
    } catch (e) {
      console.error(e);
      setStatus('ERROR');
      setErrorMsg('Lỗi hệ thống Camera AI');
    } finally {
      setProcessing(false);
    }
  };

  const confirmCandidate = async (product: Product) => {
    setProcessing(true);
    await hardwareMock.simulateWeightScale(product.weight);
    addItem(product);
    hardwareMock.playBeep();
    setProcessing(false);
    setIsOpen(false);
    setStatus('IDLE');
  };

  const cancel = () => {
    setIsOpen(false);
    setStatus('IDLE');
  };

  return { isOpen, status, detectedProduct, candidates, errorMsg, simulateObjectDrop, confirmCandidate, cancel };
}
