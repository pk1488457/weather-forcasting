import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { GroundingChunk } from '../types';

interface Props {
  chunks: GroundingChunk[];
}

export const GroundingSources: React.FC<Props> = ({ chunks }) => {
  if (!chunks || chunks.length === 0) return null;

  // Filter out chunks that might not have web data (just in case)
  const validChunks = chunks.filter(c => c.web?.uri && c.web?.title);

  if (validChunks.length === 0) return null;

  return (
    <div className="mt-6 pt-4 border-t border-slate-700/50">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
        <Globe className="w-3 h-3" />
        Verified Sources
      </h3>
      <div className="flex flex-wrap gap-2">
        {validChunks.map((chunk, idx) => (
          <a
            key={idx}
            href={chunk.web!.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-full transition-colors duration-200 border border-slate-700"
          >
            <span className="truncate max-w-[150px]">{chunk.web!.title}</span>
            <ExternalLink className="w-3 h-3 opacity-50" />
          </a>
        ))}
      </div>
    </div>
  );
};