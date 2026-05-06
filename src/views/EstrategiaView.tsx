import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { generateStrategy } from '../lib/gemini';
import { motion, AnimatePresence } from 'motion/react';

export default function EstrategiaView() {
  const { data, updateField } = useProject();
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const strategy = data.strategy || {
    shortTerm: "",
    mediumTerm: "",
    longTerm: "",
    kpis: "",
    userDefinition: ""
  };

  const steps = [
    { title: 'Curto Prazo', desc: 'Ações rápidas para gerar caixa e testar a oferta.' },
    { title: 'Médio Prazo', desc: 'Nutrição, relacionamento e construção de público.' },
    { title: 'Longo Prazo', desc: 'Posicionamento e consolidação de marca.' },
    { title: 'O Alvo', desc: 'Métricas de sucesso e a sua decisão de foco final.' },
  ];

  const handleGenerate = async () => {
    if (!data.brandScript || !data.brandScript.characterWant) {
      alert("Por favor, preencha o framework Narrativo primeiro.");
      return;
    }
    
    setIsGenerating(true);
    updateField('status', 'Criando Estratégias e KPIs com IA...');
    try {
      const generated = await generateStrategy(data);
      updateField('strategy', generated);
      updateField('status', 'Estratégia Concluída!');
    } catch (e) {
      console.error(e);
      updateField('status', 'Erro ao gerar Estratégia');
    } finally {
      setIsGenerating(false);
    }
  };

  const updateStrategyField = (field: string, value: string) => {
    updateField('strategy', { ...strategy, [field]: value } as any);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) setCurrentStep(v => v + 1);
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(v => v - 1);
  };

  return (
    <div className="max-w-4xl mx-auto w-full pb-24 text-white flex flex-col h-full min-h-[70vh]">
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-end justify-between">
        <div className="mb-6 md:mb-0">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D97706] mb-4">Capítulo 3</h3>
          <h2 className="text-5xl font-light italic font-serif text-white leading-tight mb-4 drop-shadow-lg">
            Estratégias de<br/> Mercado
          </h2>
          <p className="text-base text-white/70 leading-relaxed font-serif max-w-xl">
            Com base na sua narrativa, construa ações táticas guiadas.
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
                  Processando...
              </span>
          ) : '✧ IA: Estrategizar'}
        </button>
      </div>

      {/* Progress Stepper */}
      <div className="mb-12 flex justify-between items-center relative isolation-auto">
         <div className="absolute top-1/2 left-0 w-full h-px bg-white/10 -z-10 -translate-y-1/2"></div>
         <div 
           className="absolute top-1/2 left-0 h-px bg-[#D97706] -z-10 -translate-y-1/2 transition-all duration-700 ease-in-out" 
           style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
         ></div>

         {steps.map((step, idx) => {
            const isActive = idx === currentStep;
            const isPast = idx < currentStep;
            return (
              <button 
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`relative flex flex-col items-center group ${isActive ? 'scale-110' : 'hover:scale-105'} transition-all`}
              >
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 font-serif font-bold text-sm transition-colors duration-500 shadow-lg ${
                    isActive 
                      ? 'bg-[#D97706] text-black shadow-[0_0_20px_rgba(217,119,6,0.6)]' 
                      : isPast 
                        ? 'bg-white/20 text-white border border-white/30' 
                        : 'bg-black text-white/40 border border-white/10'
                  }`}
                >
                  {idx + 1}
                </div>
                <span className={`text-[10px] uppercase tracking-widest font-bold absolute -bottom-5 whitespace-nowrap transition-colors duration-500 ${
                  isActive ? 'text-[#D97706] opacity-100' : 'text-white/40 opacity-0 group-hover:opacity-100'
                }`}>
                  {step.title}
                </span>
              </button>
            )
         })}
      </div>

      <div className="flex-1 relative">
         <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20, filter: 'blur(8px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -20, filter: 'blur(8px)' }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="bg-black/40 backdrop-blur-3xl p-12 py-16 rounded-[2.5rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] min-h-[400px] flex flex-col justify-center"
            >
                <h3 className="text-3xl font-serif italic text-[#D97706] mb-4 drop-shadow-md">{steps[currentStep].title}</h3>
                <p className="text-white/60 mb-10 font-serif leading-relaxed text-lg max-w-2xl">{steps[currentStep].desc}</p>
                
                {currentStep === 0 && (
                    <textarea 
                        autoFocus
                        className="flex-1 w-full bg-transparent border-b-2 border-white/20 pb-4 text-2xl font-light font-serif outline-none focus:border-[#D97706] text-white placeholder-white/30 resize-none leading-relaxed transition-colors"
                        value={strategy.shortTerm}
                        onChange={(e) => updateStrategyField('shortTerm', e.target.value)}
                        placeholder="Ex: Lançar campanha de reativação para a base atual..."
                    />
                )}
                
                {currentStep === 1 && (
                    <textarea 
                        autoFocus
                        className="flex-1 w-full bg-transparent border-b-2 border-white/20 pb-4 text-2xl font-light font-serif outline-none focus:border-[#D97706] text-white placeholder-white/30 resize-none leading-relaxed transition-colors"
                        value={strategy.mediumTerm}
                        onChange={(e) => updateStrategyField('mediumTerm', e.target.value)}
                        placeholder="Ex: Criar newsletter semanal para nutrir leads gerados..."
                    />
                )}

                {currentStep === 2 && (
                    <textarea 
                        autoFocus
                        className="flex-1 w-full bg-transparent border-b-2 border-white/20 pb-4 text-2xl font-light font-serif outline-none focus:border-[#D97706] text-white placeholder-white/30 resize-none leading-relaxed transition-colors"
                        value={strategy.longTerm}
                        onChange={(e) => updateStrategyField('longTerm', e.target.value)}
                        placeholder="Ex: Publicar livro ou evento presencial para se tornar autoridade..."
                    />
                )}

                {currentStep === 3 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="flex flex-col">
                            <label className="text-[10px] uppercase font-bold tracking-widest text-[#D97706] mb-4">Métricas de Sucesso (KPIs)</label>
                            <textarea 
                                autoFocus
                                className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] p-6 text-base font-serif outline-none focus:border-[#D97706] text-white placeholder-white/30 min-h-[160px] resize-none leading-relaxed"
                                value={strategy.kpis}
                                onChange={(e) => updateStrategyField('kpis', e.target.value)}
                                placeholder="50 Leads/mês, CAC < R$30..."
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-[10px] uppercase font-bold tracking-widest text-[#D97706] mb-4">Ação Principal (Foco)</label>
                            <textarea 
                                className="w-full bg-gradient-to-br from-[#D97706]/10 to-transparent border border-[#D97706]/30 rounded-[1.5rem] p-6 text-base font-serif outline-none focus:border-[#D97706] text-white placeholder-white/40 min-h-[160px] resize-none leading-relaxed"
                                value={strategy.userDefinition}
                                onChange={(e) => updateStrategyField('userDefinition', e.target.value)}
                                placeholder="A prioridade é estruturar a Isca Digital de topo de funil."
                            />
                        </div>
                    </div>
                )}

            </motion.div>
         </AnimatePresence>
      </div>

      {/* Navigation Footer */}
      <div className="flex justify-between mt-12 pt-8 border-t border-white/10">
        <button
          onClick={handlePrev}
          disabled={currentStep === 0}
          className={`flex items-center px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
            currentStep === 0 
              ? 'opacity-0 pointer-events-none' 
              : 'bg-white/5 hover:bg-white/10 text-white'
          }`}
        >
          <span className="mr-3">←</span> Anterior
        </button>

        <button
          onClick={handleNext}
          disabled={currentStep === steps.length - 1}
          className={`flex items-center px-8 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
            currentStep === steps.length - 1
              ? 'opacity-0 pointer-events-none'
              : 'bg-white text-black hover:bg-[#D97706] hover:text-white shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(217,119,6,0.5)]'
          }`}
        >
           Avançar Estratégia <span className="ml-3">→</span>
        </button>
      </div>
    </div>
  );
}
