import React, { useState, useEffect } from 'react';
import { fetchTranslationExercise, evaluateTranslation } from '../services/geminiService';
import { TranslationSource, TranslationFeedback } from '../types';
import { ArrowRight, CheckCircle, RefreshCcw, AlertCircle, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

export const TranslationExercise: React.FC = () => {
  const [source, setSource] = useState<TranslationSource | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<TranslationFeedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [difficulty, setDifficulty] = useState('B1'); // Default to B1 as requested
  const [showOriginal, setShowOriginal] = useState(false);

  const loadExercise = async () => {
    setLoading(true);
    setSource(null);
    setFeedback(null);
    setUserInput('');
    setShowOriginal(false);
    try {
      const data = await fetchTranslationExercise(difficulty);
      setSource(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadExercise();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCheck = async () => {
    if (!source || !userInput.trim()) return;
    setEvaluating(true);
    try {
      const result = await evaluateTranslation(source, userInput);
      setFeedback(result);
    } catch (error) {
      console.error(error);
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-slate-500 animate-pulse">Finding a {difficulty} level paragraph...</p>
      </div>
    );
  }

  if (!source) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Something went wrong fetching the exercise.</p>
        <button onClick={loadExercise} className="text-indigo-600 font-semibold hover:underline">Try Again</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-24">
      {/* Header / Controls */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-indigo-500" />
          Back Translation
        </h2>
        <select 
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            // Trigger reload in useEffect or manually
            setTimeout(loadExercise, 100); 
          }}
          className="bg-white border border-slate-200 text-sm font-medium rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm cursor-pointer"
        >
          <option value="A1">A1 - Beginner</option>
          <option value="A2">A2 - Elementary</option>
          <option value="B1">B1 - Intermediate</option>
          <option value="B2">B2 - Upper Intermediate</option>
          <option value="C1">C1 - Advanced</option>
          <option value="C2">C2 - Proficiency</option>
        </select>
      </div>

      {/* Source Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
            <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded">
                Topic: {source.topic}
            </span>
            <span className="text-xs font-bold text-slate-400 border border-slate-200 px-2 py-1 rounded">
                {difficulty}
            </span>
        </div>
        <p className="text-xl text-slate-800 font-serif leading-relaxed tracking-wide mb-4">
          {source.chineseSource}
        </p>
        <div className="text-sm text-slate-400 italic">
          Translate this back into English below.
        </div>
      </div>

      {/* Input Area */}
      <div className="relative mb-6">
        <textarea
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder="Type your English translation here..."
          className="w-full h-40 p-4 rounded-2xl border border-slate-700 bg-slate-800 text-white placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/50 outline-none resize-none text-lg font-medium transition-all"
          disabled={!!feedback}
        />
        {!feedback && (
            <div className="absolute bottom-4 right-4">
                 {/* Sticky on mobile is handled by global layout, but this is inline desktop */}
            </div>
        )}
      </div>

      {/* Feedback Section */}
      {evaluating && (
         <div className="bg-indigo-50 rounded-xl p-8 text-center animate-pulse mb-6">
            <Sparkles className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
            <p className="text-indigo-800 font-medium">Analyzing your grammar and style...</p>
         </div>
      )}

      {feedback && (
        <div className="space-y-6 animate-fade-in-up">
          {/* Score Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
            <div className={`p-6 text-white flex justify-between items-center ${
                feedback.score >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
                feedback.score >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
                'bg-gradient-to-r from-rose-500 to-pink-500'
            }`}>
               <div>
                  <h3 className="text-2xl font-bold">Score: {feedback.score}</h3>
                  <p className="text-white/90 text-sm font-medium">{feedback.generalComment}</p>
               </div>
               <div className="bg-white/20 p-2 rounded-full">
                  {feedback.score >= 80 ? <CheckCircle className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
               </div>
            </div>

            <div className="p-6 space-y-4">
                {/* Comparison */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <button 
                        onClick={() => setShowOriginal(!showOriginal)}
                        className="flex items-center justify-between w-full text-left mb-2 group"
                    >
                        <span className="font-semibold text-slate-700 text-sm uppercase tracking-wide">Original English Text</span>
                        {showOriginal ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </button>
                    
                    {showOriginal && (
                         <p className="text-emerald-700 font-medium leading-relaxed border-l-4 border-emerald-400 pl-3 py-1 bg-emerald-50/50 rounded-r-lg">
                            {source.englishOriginal}
                        </p>
                    )}
                </div>

                 {/* Improved Version */}
                 <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <h4 className="font-semibold text-indigo-800 text-sm uppercase tracking-wide mb-2">AI Suggested Version</h4>
                    <p className="text-indigo-900 leading-relaxed">
                        {feedback.improvedVersion}
                    </p>
                </div>

                {/* Specific Corrections */}
                {feedback.corrections.length > 0 && (
                    <div className="mt-4">
                        <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-500" />
                            Key Improvements
                        </h4>
                        <div className="space-y-3">
                            {feedback.corrections.map((item, idx) => (
                                <div key={idx} className="bg-white border border-slate-100 rounded-lg p-3 shadow-sm text-sm">
                                    <div className="flex flex-wrap gap-2 items-center mb-1">
                                        <span className="text-rose-500 line-through decoration-rose-300">{item.segment}</span>
                                        <ArrowRight className="w-3 h-3 text-slate-300" />
                                        <span className="text-emerald-600 font-bold bg-emerald-50 px-1.5 rounded">{item.correction}</span>
                                    </div>
                                    <p className="text-slate-500 text-xs mt-1">{item.reason}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
          </div>

          <button
            onClick={loadExercise}
            className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-colors flex justify-center items-center gap-2"
          >
            Next Exercise <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Sticky Action Button for Mobile / Desktop if not feedback */}
      {!feedback && !evaluating && (
        <div className="fixed bottom-20 left-0 right-0 px-4 md:static md:bottom-auto md:px-0 md:mt-6 z-20">
          <button
            onClick={handleCheck}
            disabled={!userInput.trim()}
            className="w-full max-w-3xl mx-auto py-4 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-200 disabled:opacity-50 disabled:shadow-none hover:bg-indigo-700 hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2"
          >
            Check My Translation
          </button>
        </div>
      )}
    </div>
  );
};