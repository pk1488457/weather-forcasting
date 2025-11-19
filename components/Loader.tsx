import React from 'react';
import { CloudSun, Wind } from 'lucide-react';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-4 animate-pulse">
      <div className="relative">
        <CloudSun className="w-16 h-16 text-blue-400 animate-bounce" />
        <Wind className="w-8 h-8 text-gray-300 absolute -bottom-2 -right-2 animate-spin-slow" />
      </div>
      <p className="text-slate-400 font-medium text-lg">Forecasting...</p>
    </div>
  );
};