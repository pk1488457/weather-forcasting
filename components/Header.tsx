import React from 'react';
import { CloudRain } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="w-full p-6 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center space-x-3">
        <div className="bg-blue-600 p-2 rounded-lg">
          <CloudRain className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white">
          SkyCast <span className="text-blue-400">AI</span>
        </h1>
      </div>
      <div className="hidden md:block text-sm text-slate-400">
        Powered by Gemini 2.5 & Google Search
      </div>
    </header>
  );
};