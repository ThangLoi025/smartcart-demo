'use client';

import { useCamera } from '@/hooks/useCamera';
import { Camera, CheckCircle2, AlertCircle, X, Check } from 'lucide-react';
import Button from './Button';

export default function CameraSimModal({ cameraHook }: { cameraHook: ReturnType<typeof useCamera> }) {
  const { isOpen, status, detectedProduct, candidates, errorMsg, confirmCandidate, cancel } = cameraHook;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl flex flex-col relative animate-in zoom-in-95 duration-200">
        
        <div className="p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden bg-slate-50 border border-slate-200">
            {status === 'DETECTING' && (
              <Camera className="w-10 h-10 text-blue-500 animate-pulse" />
            )}
            {status === 'CONFIRMING' && (
              <span className="text-4xl">🤔</span>
            )}
            {status === 'ERROR' && (
              <AlertCircle className="w-12 h-12 text-rose-500 animate-pulse" />
            )}
            {status === 'IDLE' && detectedProduct && (
              <CheckCircle2 className="w-12 h-12 text-green-600 animate-bounce" />
            )}
          </div>

          <div className="min-h-[4rem] w-full">
            {status === 'DETECTING' && (
              <div className="text-blue-600 font-medium animate-pulse">
                Camera đang nhận diện sản phẩm...
              </div>
            )}
            
            {status === 'CONFIRMING' && (
              <div className="flex flex-col items-center">
                <p className="text-slate-800 font-medium mb-3">Vui lòng xác nhận sản phẩm:</p>
                <div className="flex flex-col gap-2 w-full">
                  {candidates.map(c => (
                    <button 
                      key={c.id} 
                      onClick={() => confirmCandidate(c)}
                      className="flex items-center gap-3 p-2 border border-slate-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors text-left"
                    >
                      <span className="text-2xl">{c.emoji}</span>
                      <span className="text-sm font-medium text-slate-800 flex-1 line-clamp-1">{c.name}</span>
                    </button>
                  ))}
                  <button onClick={cancel} className="mt-2 text-sm text-slate-500 hover:text-rose-500">
                    Thử lại (Vật thể khác)
                  </button>
                </div>
              </div>
            )}

            {status === 'ERROR' && (
              <div className="text-rose-600 font-medium">
                {errorMsg}
              </div>
            )}

            {status === 'IDLE' && detectedProduct && (
              <div className="text-green-600 font-medium flex flex-col items-center gap-1">
                <span>Đã thêm {detectedProduct.name}!</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
