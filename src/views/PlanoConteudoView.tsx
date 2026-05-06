import React, { useState } from 'react';
import { useProject, ContentPlanItem } from '../context/ProjectContext';
import { generateContentPlan } from '../lib/gemini';
import { motion, AnimatePresence } from 'motion/react';

const defaultPlan: ContentPlanItem[] = [
  {
    day: 'SEG',
    options: [
      { type: '', title: '', description: '' },
      { type: '', title: '', description: '' },
      { type: '', title: '', description: '' }
    ]
  },
  {
    day: 'QUA',
    options: [
      { type: '', title: '', description: '' },
      { type: '', title: '', description: '' },
      { type: '', title: '', description: '' }
    ]
  },
  {
    day: 'SEX',
    options: [
      { type: '', title: '', description: '' },
      { type: '', title: '', description: '' },
      { type: '', title: '', description: '' }
    ]
  }
];

export default function PlanoConteudoView() {
  const { data, updateField } = useProject();
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentDay, setCurrentDay] = useState(0);

  const plan = data.contentPlan || defaultPlan;

  const handleGenerate = async () => {
    if (!data.strategy || !data.strategy.userDefinition) {
      alert("Por favor, acesse a aba Estratégia e defina a sua 'Sua Decisão' para podermos gerar o conteúdo correto.");
      return;
    }
    
    setIsGenerating(true);
    updateField('status', 'Criando Estratégia de Conteúdo...');

    try {
      const generated = await generateContentPlan(data);
      updateField('contentPlan', generated);
      updateField('status', 'Plano Editorial Concluído!');
    } catch (e) {
      console.error(e);
      updateField('status', 'Erro ao gerar conteúdo');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (dayIndex: number, optionIndex: number) => {
      const newPlan = [...plan];
      newPlan[dayIndex].selectedOptionIndex = optionIndex;
      updateField('contentPlan', newPlan);
  };

  const handleNext = () => {
    if (currentDay < plan.length - 1) setCurrentDay(v => v + 1);
  };

  const handlePrev = () => {
    if (currentDay > 0) setCurrentDay(v => v - 1);
  };

  const activeItem = plan[currentDay];

  return (
    <div className="max-w-5xl mx-auto w-full pb-24 text-white flex flex-col h-full min-h-[70vh]">
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-end justify-between">
        <div className="mb-6 md:mb-0">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D97706] mb-4">Capítulo 5</h3>
          <h2 className="text-5xl font-light italic font-serif text-white leading-tight mb-6 drop-shadow-lg">
            O Plano<br/> Editorial
          </h2>
          <p className="text-base text-white/70 leading-relaxed font-serif max-w-xl">
            A execução diária importa. Escolha o conteúdo que faz mais sentido para cada dia.
          </p>
        </div>
        
        <button 
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`h-12 px-8 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all shadow-[0_0_40px_rgba(217,119,6,0.2)] flex items-center justify-center shrink-0 ${
            isGenerating ? 'bg-white/5 text-white/30 cursor-not-allowed' : 'bg-gradient-to-r from-[#D97706] to-[#b45309] text-white hover:from-[#f59e0b] hover:to-[#D97706] hover:-translate-y-0.5'
          }`}
        >
          {isGenerating ? (
              <span className="flex items-center">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-white/20 border-t-white/80 animate-spin mr-2"></span>
                  Roteirizando...
              </span>
          ) : '✧ Gerar Calendário Completo'}
        </button>
      </div>

      {/* Progress Stepper for Days */}
      <div className="mb-12 flex justify-between items-center relative isolation-auto max-w-2xl mx-auto w-full">
         <div className="absolute top-1/2 left-0 w-full h-px bg-white/10 -z-10 -translate-y-1/2"></div>
         {plan.length > 1 && (
            <div 
              className="absolute top-1/2 left-0 h-px bg-[#D97706] -z-10 -translate-y-1/2 transition-all duration-700 ease-in-out" 
              style={{ width: `${(currentDay / (plan.length - 1)) * 100}%` }}
            ></div>
         )}

         {plan.map((item, idx) => {
            const isActive = idx === currentDay;
            const isPast = idx < currentDay;
            return (
              <button 
                key={idx}
                onClick={() => setCurrentDay(idx)}
                className={`relative flex flex-col items-center group ${isActive ? 'scale-110' : 'hover:scale-105'} transition-all`}
              >
                <div 
                  className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 font-serif font-bold text-sm transition-colors duration-500 shadow-lg ${
                    isActive 
                      ? 'bg-[#D97706] text-black shadow-[0_0_20px_rgba(217,119,6,0.6)]' 
                      : isPast 
                        ? 'bg-white/20 text-white border border-white/30' 
                        : 'bg-black text-white/40 border border-white/10'
                  }`}
                >
                  {item.day || `D${idx+1}`}
                </div>
              </button>
            )
         })}
      </div>

      <div className="flex-1 relative">
         <AnimatePresence mode="wait">
            <motion.div
              key={currentDay}
              initial={{ opacity: 0, x: 20, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -20, filter: 'blur(8px)' }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="bg-black/40 text-white backdrop-blur-3xl p-10 py-12 rounded-[2rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-64 h-64 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-white/5 to-transparent pointer-events-none"></div>

              <h3 className="text-3xl font-serif italic mb-8 flex items-center text-white drop-shadow-md">
                  Selecione o conteúdo de {activeItem.day || `Dia ${currentDay + 1}`}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
                {activeItem.options && activeItem.options.map((opt, optIdx) => {
                    const isSelected = activeItem.selectedOptionIndex === optIdx;
                    return (
                        <div 
                          key={optIdx} 
                          onClick={() => handleSelectOption(currentDay, optIdx)}
                          className={`p-8 rounded-[1.5rem] border flex flex-col cursor-pointer transition-all group/card ${
                              isSelected 
                                  ? 'border-[#D97706]/50 bg-[#D97706]/10 shadow-[0_5px_30px_-5px_rgba(217,119,6,0.2)] ring-1 ring-[#D97706]/30 -translate-y-2' 
                                  : 'bg-transparent border-white/10 hover:border-white/30 hover:bg-white/5 hover:-translate-y-1'
                          }`}
                        >
                           <span className={`text-[10px] uppercase font-bold tracking-[0.2em] mb-4 block transition-colors ${
                               isSelected ? 'text-[#D97706]' : 'text-white/40 group-hover/card:text-white/70'
                           }`}>
                               {opt.type || `Opção ${optIdx + 1}`}
                           </span>
                           <h4 className={`text-xl font-serif leading-snug mb-4 ${isSelected ? 'text-[#D97706]' : 'text-white'}`}>{opt.title || "Tópico não definido"}</h4>
                           <p className="text-sm font-serif text-white/70 flex-1 leading-relaxed">
                               {opt.description || "Clique no botão acima para permitir que a IA preencha esta estratégia."}
                           </p>
                           
                           {isSelected && (
                               <div className="mt-6 pt-6 border-t border-[#D97706]/20 text-[#D97706] font-bold text-[10px] uppercase tracking-[0.15em] flex items-center">
                                   <span className="w-4 h-4 rounded-full bg-[#D97706]/20 flex items-center justify-center mr-2">✓</span>
                                   Roteiro Escolhido
                               </div>
                           )}
                        </div>
                    )
                })}
              </div>
            </motion.div>
         </AnimatePresence>
      </div>

      {/* Navigation Footer */}
      <div className="flex justify-between mt-12 pt-8 border-t border-white/10 max-w-4xl mx-auto w-full">
        <button
          onClick={handlePrev}
          disabled={currentDay === 0}
          className={`flex items-center px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
            currentDay === 0 
              ? 'opacity-0 pointer-events-none' 
              : 'bg-white/5 hover:bg-white/10 text-white'
          }`}
        >
          <span className="mr-3">←</span> Dia Anterior
        </button>

        <button
          onClick={handleNext}
          disabled={currentDay === plan.length - 1}
          className={`flex items-center px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
            currentDay === plan.length - 1
              ? 'opacity-0 pointer-events-none'
              : 'bg-white text-black hover:bg-[#D97706] hover:text-white shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(217,119,6,0.5)]'
          }`}
        >
           Próximo Dia <span className="ml-3">→</span>
        </button>
      </div>
    </div>
  );
}
