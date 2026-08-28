import React from 'react';
import { useApp } from '../../context/AppContext';
import { Play, ChevronRight, ChevronLeft, RotateCcw, CheckCircle2 } from 'lucide-react';

export const DemoBanner: React.FC = () => {
  const { isDemoActive, demoStep, nextDemoStep, prevDemoStep, resetDemo } = useApp();

  if (!isDemoActive) return null;

  const stepsList = [
    { step: 1, title: '1. Command Overview', desc: '12 Cameras online, normal baseline.' },
    { step: 2, title: '2. Live Operations', desc: 'Active multi-camera wall stream.' },
    { step: 3, title: '3. Detection Feed', desc: 'YOLO + ByteTrack target box on C01.' },
    { step: 4, title: '4. Behaviour Analysis', desc: 'Approach → Stop → Loiter pattern.' },
    { step: 5, title: '5. High Threat Alert', desc: 'Restricted Zone Entry! Threat: 78 (HIGH).' },
    { step: 6, title: '6. Command Center Alert', desc: 'Map turns RED, alert card highlighted.' },
    { step: 7, title: '7. Explainable Threat', desc: 'Factor breakdown (+20 zone, +15 approach).' },
    { step: 8, title: '8. Alert Base 15', desc: 'Forward incident to Base 15 field unit.' },
    { step: 9, title: '9. Field Verification', desc: 'Administrator marks VERIFIED.' },
    { step: 10, title: '10. Evidence Audit', desc: 'SHA-256 integrity seal preserved.' }
  ];

  const currentInfo = stepsList[demoStep - 1];

  return (
    <div className="bg-[#172033] text-white px-6 py-2.5 flex items-center justify-between z-30 shadow-md border-b border-[#245B8A]">
      <div className="flex items-center gap-3">
        <div className="bg-[#C58A18] text-white px-2.5 py-1 rounded text-xs font-black tracking-wider uppercase flex items-center gap-1.5 animate-pulse">
          <Play className="w-3.5 h-3.5 fill-current" />
          HACKATHON DEMO MODE
        </div>

        <div className="text-xs">
          <span className="font-bold text-[#93c5fd] mr-2">{currentInfo.title}:</span>
          <span className="text-slate-300 font-medium">{currentInfo.desc}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-mono font-bold text-slate-400 mr-2">
          Step {demoStep} of 10
        </span>

        <button
          onClick={prevDemoStep}
          disabled={demoStep === 1}
          className="px-2.5 py-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:opacity-40 rounded text-slate-200 flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Prev
        </button>

        <button
          onClick={nextDemoStep}
          disabled={demoStep === 10}
          className="px-3 py-1 text-xs font-bold bg-[#245B8A] hover:bg-[#1d4970] disabled:opacity-40 rounded text-white flex items-center gap-1 shadow-xs"
        >
          Next Step <ChevronRight className="w-4 h-4" />
        </button>

        <button
          onClick={resetDemo}
          className="px-2 py-1 text-xs font-semibold text-slate-400 hover:text-white"
          title="Reset Demo"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
