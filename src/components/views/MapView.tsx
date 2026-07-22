'use client';

import { useEffect, useState, useMemo } from 'react';
import { useUIStore } from '@/store/uiStore';
import { ViewState } from '@/lib/constants';
import Button from '@/components/ui/Button';
import { ArrowLeft, Navigation, MapPin, Tag } from 'lucide-react';
import { Product } from '@/types';

const GRID_SIZE = 20; // 20x20 grid

interface Point {
  x: number;
  y: number;
}

const getDistance = (p1: Point, p2: Point) => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

export default function MapView() {
  const { setActiveView, navigationTarget, navigateToProduct } = useUIStore();
  const [currentLoc, setCurrentLoc] = useState<Point>({ x: 10, y: 15 }); // Start near the entrance
  const [hasArrived, setHasArrived] = useState(false);
  const [showPromo, setShowPromo] = useState(false);

  // Determine the best target coordinate based on BR_NAV_01
  const targetLoc = useMemo(() => {
    if (!navigationTarget || !navigationTarget.location_coords || navigationTarget.location_coords.length === 0) {
      return null;
    }
    // BR_NAV_01: automatically select the coordinate with the minimum physical distance
    let closest = navigationTarget.location_coords[0];
    let minDistance = getDistance(currentLoc, closest);

    for (let i = 1; i < navigationTarget.location_coords.length; i++) {
      const dist = getDistance(currentLoc, navigationTarget.location_coords[i]);
      if (dist < minDistance) {
        minDistance = dist;
        closest = navigationTarget.location_coords[i];
      }
    }
    return closest;
  }, [navigationTarget]);

  // IPS Mock Simulation Loop
  useEffect(() => {
    if (!targetLoc || hasArrived) return;

    const interval = setInterval(() => {
      setCurrentLoc(prev => {
        const dx = targetLoc.x - prev.x;
        const dy = targetLoc.y - prev.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= 2) {
          setHasArrived(true);
          return prev;
        }

        // Move 1 step towards target (simplified straight line for demo)
        const stepX = prev.x + (dx / dist) * 1;
        const stepY = prev.y + (dy / dist) * 1;
        
        // Mock Location Promo: If passing near (15, 15) which is a "Hot Zone"
        if (getDistance({ x: stepX, y: stepY }, { x: 15, y: 15 }) < 3) {
          setShowPromo(true);
        } else {
          setShowPromo(false);
        }

        return { x: stepX, y: stepY };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [targetLoc, hasArrived]);

  // Render the grid
  const renderGrid = () => {
    const cells = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const isTarget = targetLoc && Math.round(targetLoc.x) === x && Math.round(targetLoc.y) === y;
        const isCurrent = Math.round(currentLoc.x) === x && Math.round(currentLoc.y) === y;
        
        cells.push(
          <div 
            key={`${x}-${y}`} 
            className={`w-full h-full border border-slate-200/50 relative flex items-center justify-center
              ${x % 4 === 0 && y % 4 !== 0 ? 'bg-slate-200/40' : ''} // Mock shelves
            `}
          >
            {isTarget && (
              <div className="absolute inset-0 z-20 flex items-center justify-center">
                <MapPin className="w-8 h-8 text-rose-500 animate-bounce drop-shadow-md" />
              </div>
            )}
            {isCurrent && (
              <div className="absolute inset-0 z-30 flex items-center justify-center">
                <div className="w-6 h-6 bg-blue-500 rounded-full border-4 border-white shadow-xl animate-pulse"></div>
              </div>
            )}
          </div>
        );
      }
    }
    return cells;
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 z-40 relative">
        <Button variant="ghost" size="sm" onClick={() => {
          setActiveView(ViewState.SCANNER);
          navigateToProduct(null);
        }} className="bg-white shadow-sm text-slate-700 hover:bg-slate-100">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Trở về mua sắm
        </Button>
        {navigationTarget && (
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 flex items-center gap-2">
            <Navigation className="w-5 h-5 text-blue-500" />
            <span className="font-medium text-slate-800">
              Đang dẫn đường đến: <span className="text-blue-600 font-bold">{navigationTarget.name}</span>
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 border-2 border-slate-300 rounded-3xl bg-white relative overflow-auto custom-scrollbar shadow-inner flex flex-col items-center justify-center p-4">
        
        {!navigationTarget ? (
          <div className="text-center z-10 p-8 bg-slate-50 rounded-3xl border border-slate-200">
            <MapPin className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-700 mb-2">Bản đồ cửa hàng</h2>
            <p className="text-slate-500 max-w-sm mx-auto">
              Nhấn "Dẫn đường" tại bất kỳ sản phẩm nào để xem lộ trình ngắn nhất.
            </p>
          </div>
        ) : (
          <div className="w-full max-w-2xl max-h-[70vh] md:max-h-[80vh] aspect-square bg-slate-50 grid border-2 border-slate-800 relative rounded-xl overflow-hidden shadow-2xl" 
               style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}>
            {/* The Grid Layer */}
            {renderGrid()}

            {/* Path SVG overlay for smooth line drawing */}
            {targetLoc && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}>
                <line 
                  x1={currentLoc.x + 0.5} y1={currentLoc.y + 0.5} 
                  x2={targetLoc.x + 0.5} y2={targetLoc.y + 0.5} 
                  stroke="#3b82f6" strokeWidth="0.3" strokeDasharray="0.5 0.5" className="animate-[dash_1s_linear_infinite]" 
                />
              </svg>
            )}
          </div>
        )}

      </div>

      {/* Arrival Toast */}
      {hasArrived && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-4 rounded-full shadow-2xl animate-bounce flex items-center gap-3">
          <MapPin className="w-6 h-6" />
          <span className="font-bold text-lg">Bạn đã đến nơi!</span>
        </div>
      )}

      {/* Location Promo Popup */}
      {showPromo && !hasArrived && (
        <div className="absolute top-20 right-8 z-50 bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl shadow-2xl w-64 animate-in slide-in-from-right-10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-amber-200 text-amber-700 rounded-full flex items-center justify-center shrink-0">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-amber-900 leading-tight mb-1">Khuyến mãi gần bạn!</h4>
              <p className="text-xs text-amber-700 mb-2">Combo nước ngọt giảm 20% tại quầy kế bên.</p>
              <Button size="sm" variant="primary" className="!bg-amber-500 hover:!bg-amber-600 w-full !text-xs py-1">Xem ngay</Button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes dash {
          to { stroke-dashoffset: -1; }
        }
      `}</style>
    </div>
  );
}
