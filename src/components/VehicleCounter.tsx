import React from 'react';
import { Bike, Bus, Car, Truck } from 'lucide-react';
import { VehicleBreakdown } from '../types/traffic';

interface VehicleCounterProps {
  counts: VehicleBreakdown;
  showBicycle?: boolean;
  compact?: boolean;
}

export const VehicleCounter: React.FC<VehicleCounterProps> = ({
  counts,
  showBicycle = false,
  compact = false,
}) => {
  const items = [
    { key: 'car', label: 'Cars', value: counts.car, icon: Car, color: 'text-sky-400' },
    { key: 'motorcycle', label: 'Moto', value: counts.motorcycle, icon: Bike, color: 'text-cyan-300' },
    { key: 'bus', label: 'Buses', value: counts.bus, icon: Bus, color: 'text-amber-300' },
    { key: 'truck', label: 'Trucks', value: counts.truck, icon: Truck, color: 'text-indigo-300' },
  ];

  if (showBicycle) {
    items.push({
      key: 'bicycle',
      label: 'Bikes',
      value: counts.bicycle,
      icon: Bike,
      color: 'text-emerald-300',
    });
  }

  return (
    <div
      className={`grid ${
        showBicycle ? 'grid-cols-5' : 'grid-cols-4'
      } gap-1.5`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.key}
            className={`flex flex-col items-center justify-center rounded-lg border border-slate-800/80 bg-slate-900/65 ${
              compact ? 'px-1.5 py-1.5' : 'px-2 py-2'
            }`}
          >
            <div className="flex items-center gap-1">
              <Icon className={`h-3.5 w-3.5 ${item.color}`} />
              <span className="font-mono text-sm font-semibold text-white">{item.value}</span>
            </div>
            <span className="mt-0.5 text-[10px] text-slate-400">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};
