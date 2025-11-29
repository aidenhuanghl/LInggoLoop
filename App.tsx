import React, { useState, useEffect } from 'react';
import { AppView, Chunk } from './types';
import { fetchDailyChunks } from './services/geminiService';
import { ChunkCard } from './components/ChunkCard';
import { TranslationExercise } from './components/TranslationExercise';
import { BookOpen, Languages, Sparkles, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.CHUNKS);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [loadingChunks, setLoadingChunks] = useState(false);

  // Load daily chunks on mount only if empty
  useEffect(() => {
    if (currentView === AppView.CHUNKS && chunks.length === 0) {
      handleLoadChunks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoadChunks = async () => {
    setLoadingChunks(true);
    try {
      const newChunks = await fetchDailyChunks();
      setChunks(newChunks);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingChunks(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="bg-indigo-600 p-1.5 rounded-lg">
                    <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-indigo-500">
                    LingoLoop
                </h1>
            </div>
            {currentView === AppView.CHUNKS && (
                <button 
                    onClick={handleLoadChunks}
                    disabled={loadingChunks}
                    className="text-sm font-medium text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-colors"
                >
                    {loadingChunks ? 'Loading...' : 'New Chunks'}
                </button>
            )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 pt-6">
        
        {currentView === AppView.CHUNKS && (
          <div className="space-y-6 pb-24">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Daily Power Chunks</h2>
                <p className="text-slate-500">Master these phrases to sound more native.</p>
            </div>

            {loadingChunks ? (
               <div className="flex flex-col items-center justify-center py-20">
                   <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
                   <p className="text-slate-500">Curating today's vocabulary...</p>
               </div>
            ) : (
                <div className="grid gap-6">
                    {chunks.map((chunk, index) => (
                        <ChunkCard key={index} chunk={chunk} index={index} />
                    ))}
                </div>
            )}
            
            {!loadingChunks && chunks.length === 0 && (
                <div className="text-center py-10">
                    <button onClick={handleLoadChunks} className="text-indigo-600 underline">Reload Chunks</button>
                </div>
            )}
          </div>
        )}

        {currentView === AppView.TRANSLATION && (
          <div className="animate-fade-in">
             <TranslationExercise />
          </div>
        )}

      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-safe z-40">
        <div className="max-w-3xl mx-auto flex justify-around">
          <button
            onClick={() => setCurrentView(AppView.CHUNKS)}
            className={`flex-1 py-4 flex flex-col items-center gap-1 transition-colors ${
              currentView === AppView.CHUNKS
                ? 'text-indigo-600'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <BookOpen className={`w-6 h-6 ${currentView === AppView.CHUNKS ? 'fill-current' : ''}`} />
            <span className="text-xs font-medium">Chunks</span>
          </button>
          
          <button
            onClick={() => setCurrentView(AppView.TRANSLATION)}
            className={`flex-1 py-4 flex flex-col items-center gap-1 transition-colors ${
              currentView === AppView.TRANSLATION
                ? 'text-indigo-600'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Languages className="w-6 h-6" />
            <span className="text-xs font-medium">Back Translate</span>
          </button>
        </div>
      </nav>

        {/* Global styles for utility */}
        <style>{`
            .pb-safe {
                padding-bottom: env(safe-area-inset-bottom, 20px);
            }
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in-up {
                animation: fadeIn 0.5s ease-out forwards;
            }
        `}</style>
    </div>
  );
};

export default App;