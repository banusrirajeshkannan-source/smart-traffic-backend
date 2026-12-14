import React from 'react';
import { TrafficCone } from 'lucide-react';
import { IntersectionMap } from '../components/IntersectionMap';
import { SignalController } from '../components/SignalController';

export const SignalManagementPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <TrafficCone className="h-5 w-5 text-emerald-400" />
          <h2 className="font-display text-xl font-bold text-white">
            Intelligent Signal Management
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Real-time adaptive timing demonstration with queue demand balancing, starvation guard, and conflict interlock
        </p>
      </div>

      <SignalController />

      <IntersectionMap interactive />
    </div>
  );
};
