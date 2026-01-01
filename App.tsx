
import React, { useState, useEffect, useCallback } from 'react';
import { NewsItem, QuizStep, GameStatus, NewsOption } from './types';
import { INITIAL_DATA } from './constants';
import { generateMoreNews } from './services/geminiService';
import OptionButton from './components/OptionButton';
import confetti from 'canvas-confetti';

type GameMode = 'demo' | 'admin' | null;

const App: React.FC = () => {
  // Passord-logikk
  const APP_PASSWORD = "Norgerundt";
  const [passwordInput, setPasswordInput] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(() => {
    return sessionStorage.getItem('isAuthorized') === 'true';
  });
  const [gameMode, setGameMode] = useState<GameMode>(() => {
    return sessionStorage.getItem('gameMode') as GameMode;
  });
  const [passwordError, setPasswordError] = useState(false);

  // Spill-tilstander
  const [data, setData] = useState<NewsItem[]>(INITIAL_DATA);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<GameStatus>(GameStatus.STARTING);
  
  const [possibleTargets, setPossibleTargets] = useState<NewsItem[]>([]);
  const [currentTarget, setCurrentTarget] = useState<NewsItem | null>(null);
  
  const [currentStep, setCurrentStep] = useState<QuizStep>(QuizStep.SUBJECT);
  const [currentOptions, setCurrentOptions] = useState<NewsOption[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  const shuffle = <T,>(array: T[]): T[] => [...array].sort(() => Math.random() - 0.5);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === APP_PASSWORD) {
      setIsAuthorized(true);
      sessionStorage.setItem('isAuthorized', 'true');
      setPasswordError(false);
    } else {
      setPasswordError(true);
      setPasswordInput("");
    }
  };

  const selectMode = (mode: GameMode) => {
    setGameMode(mode);
    if (mode) sessionStorage.setItem('gameMode', mode);
  };

  const getStepText = (item: NewsItem, step: QuizStep): string => {
    switch (step) {
      case QuizStep.SUBJECT: return item.subject;
      case QuizStep.ORIGIN: return item.origin;
      case QuizStep.ACTION: return item.action;
      case QuizStep.CONTEXT: return item.context;
    }
  };

  const getStepLabel = (step: QuizStep): string => {
    switch (step) {
      case QuizStep.SUBJECT: return "Hvem?";
      case QuizStep.ORIGIN: return "Hvor fra?";
      case QuizStep.ACTION: return "Hva skjedde?";
      case QuizStep.CONTEXT: return "Hvorfor?";
    }
  };

  const generateOptionsForStep = useCallback((pool: NewsItem[], step: QuizStep, allData: NewsItem[]): NewsOption[] => {
    const validTexts = Array.from(new Set(pool.map(item => getStepText(item, step))));
    
    const correctOptions: NewsOption[] = validTexts.map(text => ({
      id: Math.random().toString(36).substr(2, 9),
      text,
      isCorrect: true
    }));

    const neededDistractors = Math.max(0, 3 - correctOptions.length);

    const distractors = allData
      .filter(item => !validTexts.includes(getStepText(item, step)))
      .map(item => getStepText(item, step));
    
    const uniqueDistractors = Array.from(new Set(distractors));
    const shuffledDistractors = shuffle(uniqueDistractors).slice(0, neededDistractors);

    const distractorOptions: NewsOption[] = shuffledDistractors.map(text => ({
      id: Math.random().toString(36).substr(2, 9),
      text,
      isCorrect: false
    }));

    return shuffle([...correctOptions, ...distractorOptions]).slice(0, 3);
  }, []);

  const startNewStory = useCallback(() => {
    setPossibleTargets(data);
    setCurrentTarget(null);
    setCurrentStep(QuizStep.SUBJECT);
    setSelectedOptionId(null);
    setCurrentOptions(generateOptionsForStep(data, QuizStep.SUBJECT, data));
    setStatus(GameStatus.PLAYING);
  }, [data, generateOptionsForStep]);

  const moveToNextStep = useCallback(() => {
    if (currentStep < QuizStep.CONTEXT) {
      const nextStep = (currentStep + 1) as QuizStep;
      setCurrentStep(nextStep);
      setSelectedOptionId(null);
      setCurrentOptions(generateOptionsForStep(possibleTargets, nextStep, data));
      setStatus(GameStatus.PLAYING);
    } else {
      startNewStory();
    }
  }, [currentStep, data, possibleTargets, generateOptionsForStep, startNewStory]);

  useEffect(() => {
    if (isAuthorized && gameMode && status === GameStatus.ANSWERED) {
      const selectedOption = currentOptions.find(o => o.id === selectedOptionId);
      if (selectedOption?.isCorrect) {
        const isLastStep = currentStep === QuizStep.CONTEXT;
        const delay = isLastStep ? 3000 : 800;
        
        const timer = setTimeout(() => {
          moveToNextStep();
        }, delay);
        
        return () => clearTimeout(timer);
      }
    }
  }, [status, selectedOptionId, currentOptions, currentStep, moveToNextStep, isAuthorized, gameMode]);

  const handleSelectOption = (option: NewsOption) => {
    if (status !== GameStatus.PLAYING) return;
    
    const matchingItems = possibleTargets.filter(item => getStepText(item, currentStep) === option.text);
    const isActuallyCorrect = matchingItems.length > 0;

    setSelectedOptionId(option.id);
    setStatus(GameStatus.ANSWERED);

    if (isActuallyCorrect) {
      setPossibleTargets(matchingItems);
      setCurrentTarget(matchingItems[0]);
      setScore(prev => prev + 1);
      option.isCorrect = true;

      if (currentStep === QuizStep.CONTEXT) {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#6366f1', '#10b981', '#f59e0b', '#ef4444']
        });
      }
    } else {
      option.isCorrect = false;
    }
  };

  const handleGoBack = () => {
    if (status === GameStatus.ANSWERED) {
      const selectedOption = currentOptions.find(o => o.id === selectedOptionId);
      if (selectedOption?.isCorrect) {
        setScore(prev => Math.max(0, prev - 1));
      }
      setSelectedOptionId(null);
      setStatus(GameStatus.PLAYING);
      return;
    }
    startNewStory();
  };

  useEffect(() => {
    if (isAuthorized && gameMode && status === GameStatus.STARTING) {
      startNewStory();
    }
  }, [status, startNewStory, isAuthorized, gameMode]);

  // Passord-skjerm
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
        <div className="max-w-sm w-full bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in zoom-in duration-500">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002-2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-xl font-black text-slate-900 mb-2">Norge Rundt Memory</h1>
            <p className="text-slate-500 text-sm">Vennligst oppgi passord for å spille</p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Passord..."
                autoFocus
                className={`w-full px-5 py-4 bg-slate-50 border-2 rounded-2xl outline-none transition-all font-bold text-center ${
                  passwordError ? 'border-rose-300 bg-rose-50 text-rose-900 animate-shake' : 'border-transparent focus:border-indigo-500 focus:bg-white'
                }`}
              />
              {passwordError && (
                <p className="text-rose-500 text-[10px] font-black uppercase tracking-wider mt-2 text-center">
                  Feil passord, prøv igjen
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all"
            >
              LÅS OPP
            </button>
          </form>
        </div>
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
          }
          .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
        `}</style>
      </div>
    );
  }

  // Modus-velger
  if (!gameMode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
        <div className="max-w-sm w-full space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-black text-slate-900 mb-2">Velg Modus</h1>
            <p className="text-slate-500 text-sm">Hvordan vil du spille i dag?</p>
          </div>
          
          <button 
            onClick={() => selectMode('demo')}
            className="w-full bg-white p-6 rounded-3xl border-2 border-transparent hover:border-indigo-500 shadow-xl shadow-slate-200/50 transition-all group text-left"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-black text-slate-900">Demo Mode</span>
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            <p className="text-slate-500 text-xs">Strippet og rent. Kun spillet, ingen hjelpemidler eller lister.</p>
          </button>

          <button 
            onClick={() => selectMode('admin')}
            className="w-full bg-white p-6 rounded-3xl border-2 border-transparent hover:border-indigo-500 shadow-xl shadow-slate-200/50 transition-all group text-left"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-black text-slate-900">Admin Mode</span>
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
                </svg>
              </div>
            </div>
            <p className="text-slate-500 text-xs">Full oversikt. Se alle mulige løsninger og tekniske detaljer.</p>
          </button>
        </div>
      </div>
    );
  }

  const selectedOption = currentOptions.find(o => o.id === selectedOptionId);
  const wasCorrect = selectedOption?.isCorrect;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <div className="max-w-md mx-auto w-full flex flex-col px-4 pb-20">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 mt-10 px-2">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-1">Norge Rundt Memory</h1>
            <p className="text-indigo-500 text-[10px] font-black uppercase tracking-widest">
              {getStepLabel(currentStep)} {gameMode === 'admin' && <span className="text-slate-300 ml-2">| ADMIN</span>}
            </p>
          </div>
          <div className="flex space-x-2">
            <div className="bg-white px-3 py-1.5 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-1">
              <span className="text-[10px] font-black text-slate-400">SCORE</span>
              <span className="text-sm font-black text-indigo-600">{score}</span>
            </div>
            <button 
              onClick={() => selectMode(null)}
              className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
              title="Bytt modus"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-grow flex flex-col">
          {/* Progresjon */}
          <div className="flex space-x-1.5 mb-6 px-1">
            {[0, 1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`h-2.5 flex-grow rounded-full transition-all duration-500 ${
                  currentStep > i || (currentStep === i && status === GameStatus.ANSWERED && wasCorrect)
                  ? 'bg-emerald-500' 
                  : (currentStep === i ? 'bg-indigo-500 animate-pulse' : 'bg-slate-200')
                }`} 
              />
            ))}
          </div>

          {/* Kontroll-rad */}
          <div className="flex justify-end mb-4 px-1 min-h-[2rem]">
            {(currentStep > QuizStep.SUBJECT || status === GameStatus.ANSWERED) && (
              <button 
                onClick={handleGoBack}
                className="flex items-center space-x-1 text-slate-400 hover:text-indigo-500 transition-colors text-[10px] font-black uppercase tracking-wider bg-white shadow-sm border border-slate-100 px-3 py-1.5 rounded-full animate-in fade-in slide-in-from-right-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>{status === GameStatus.ANSWERED ? 'Angre valg' : 'Start på nytt'}</span>
              </button>
            )}
          </div>

          {/* Valgbokser */}
          <div className="space-y-1 animate-in fade-in duration-500">
            {currentOptions.map((option) => (
              <OptionButton
                key={option.id}
                option={option}
                onSelect={handleSelectOption}
                disabled={status === GameStatus.ANSWERED}
                isRevealed={status === GameStatus.ANSWERED}
                isSelected={selectedOptionId === option.id}
              />
            ))}
          </div>

          {/* Handlingsknapper etter feil */}
          {status === GameStatus.ANSWERED && !wasCorrect && (
            <div className="mt-6 animate-in zoom-in-95 duration-300">
              <button
                onClick={startNewStory}
                className="w-full py-5 rounded-2xl font-black text-lg shadow-lg bg-rose-500 text-white hover:bg-rose-600 transition-all flex items-center justify-center space-x-2"
              >
                <span>Prøv på nytt</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Admin-panel nederst */}
        {gameMode === 'admin' && (
          <div className="mt-20 pt-10 border-t border-slate-200 animate-in fade-in duration-700">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 text-center">
              Mulige løsninger ({possibleTargets.length})
            </h4>
            <div className="grid gap-2">
              {possibleTargets.map((target, idx) => (
                <div 
                  key={idx} 
                  className="bg-white p-4 rounded-xl border border-slate-100 text-[11px] shadow-sm leading-relaxed"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-black text-slate-900">{target.subject}</span>
                    <span className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded text-[9px] font-black">{target.origin}</span>
                  </div>
                  <div className="text-slate-500 italic mb-1">{target.action}</div>
                  <div className="text-emerald-600 font-bold">{target.context}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
