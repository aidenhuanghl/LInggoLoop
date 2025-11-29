import React from 'react';
import { Chunk } from '../types';
import { BookOpen, MessageCircle, Star } from 'lucide-react';

interface ChunkCardProps {
  chunk: Chunk;
  index: number;
}

export const ChunkCard: React.FC<ChunkCardProps> = ({ chunk, index }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="bg-indigo-50 p-4 border-b border-indigo-100 flex justify-between items-center">
        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider bg-white px-2 py-1 rounded-md">
          Chunk #{index + 1}
        </span>
        <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
          {chunk.usageContext}
        </span>
      </div>
      
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-2xl font-bold text-slate-800 mb-1">{chunk.phrase}</h3>
          <p className="text-slate-600 font-medium">{chunk.definition}</p>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
          <div className="flex items-start gap-3">
            <MessageCircle className="w-5 h-5 text-indigo-500 mt-0.5 flex-shrink-0" />
            <p className="text-slate-700 italic text-sm leading-relaxed">
              "{chunk.exampleSentence}"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};