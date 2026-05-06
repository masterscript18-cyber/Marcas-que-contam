import React, { useState } from 'react';
import { useProject, BrandScript } from '../context/ProjectContext';
import { generateBrandScript } from '../lib/gemini';
import { motion, AnimatePresence } from 'motion/react';

const defaultScript: BrandScript = {
  characterWant: "",
  problem: { villain: "", external: "", internal: "", philosophical: "" },
  guide: { empathy: "", competency: "" },
  plan: { process: "", agreement: "" },
  cta: { direct: "", transitional: "" },
  failure: "",
  success: "",
  transformation: { from: "", to: "" },
  controllingIdea: ""
};

interface SectionProps {
  title: string;
  objPath: string;
  value: string | undefined;
  placeholder: string;
  onChange: (path: string, value: string) => void;
  autoFocus?: boolean;
}

const Section = ({ title, objPath, value, placeholder, onChange, autoFocus }: SectionProps) => (
  <div className="mb-6 group">
    <label className={`block text-[10px] font-bold uppercase tracking-[0.15em] mb-2 transition-colors text-white/40 group-focus-within:text-[#D97706]`}>
      {title}
    </label>
    <textarea 
      autoFocus={autoFocus}
      className={`w-full border-b pb-2 text-base font-serif outline-none min-h-[60px] transition-all resize-none bg-transparent border-white/10 text-white placeholder-white/20 focus:border-[#D97706]`}
      value={value || ''}
      onChange={(e) => {
          onChange(objPath, e.target.value);
          // auto resize
          e.target.style.height = 'auto';
          e.target.style.height = e.target.scrollHeight + 'px';
      }}
      placeholder={placeholder}
    />
  </div>
);

export default function BrandScriptView() {
  const { data, updateField } = useProject();
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  
  const script = data.brandScript || defaultScript;

  const steps = [
    { id: 'want', title: 'O Desejo', numeration: 'I.', roman: 'I' },
    { id: 'problem', title: 'O Problema', numeration: 'II.', roman: 'II' },
    { id: 'guide', title: 'O Guia', numeration: 'III.', roman: 'III' },
    { id: 'plan', title: 'O Plano', numeration: 'IV.', roman: 'IV & V' },
    { id: 'stakes', title: 'Os Riscos', numeration: 'VI.', roman: 'VI & VII' },
    { id: 'transformation', title: 'A Transformação', numeration: 'VIII.', roman: 'VIII' },
  ];

  const handleGenerate = async () => {
    if (!data.diagnostico) {
      alert("Por favor, faça o diagnóstico primeiro para gerarmos um script alinhado com a sua marca.");
      return;
    }
    
    setIsGenerating(true);
    updateField('status', 'Preenchendo BrandScript com Inteligência Artificial...');
    try {
      const generated = await generateBrandScript(data);
      updateField('brandScript', generated);
      updateField('status', 'BrandScript Preenchido!');
    } catch (e) {
      console.error(e);
      updateField('status', 'Erro ao preencher Script');
    } finally {
      setIsGenerating(false);
    }
  };

  const updateScriptField = (path: string, value: string) => {
    const newScript = JSON.parse(JSON.stringify(script));
    const parts = path.split('.');
    
    if (parts.length === 1) {
      newScript[parts[0]] = value;
    } else if (parts.length === 2) {
      if (!newScript[parts[0]]) newScript[parts[0]] = {};
      newScript[parts[0]][parts[1]] = value;
    }
    
    updateField('brandScript', newScript);
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) setCurrentStep(v => v + 1);
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(v => v - 1);
  };

  const renderStepContent = () => {
    switch(currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <h3 className="text-3xl font-serif italic text-white flex items-center mb-8 drop-shadow-md">
                <span className="text-[#D97706] font-light mr-4 text-4xl">I.</span> 
                O Herói Quer Algo
            </h3>
            <p className="text-white/60 mb-8 font-serif leading-relaxed">
              Toda boa história começa com um herói que quer alguma coisa. Se o desejo não for claro, o público não se engaja. Qual é o desejo primário do seu cliente?
            </p>
            <Section autoFocus title="O Desejo Primário do Protagonista" objPath="characterWant" value={script.characterWant} placeholder="Ex: Ter mais tempo livre, aumentar segurança da família, crescer na carreira..." onChange={updateScriptField} />
          </div>
        );
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-3xl font-serif italic text-white flex items-center mb-8 drop-shadow-md">
                <span className="text-[#D97706] font-light mr-4 text-4xl">II.</span> 
                E Tem um Problema
            </h3>
            <p className="text-white/60 mb-8 font-serif leading-relaxed">
              O herói encontra um obstáculo. O cliente não compra seu produto, ele compra a solução para um problema.
            </p>
            <div className="grid grid-cols-2 gap-x-12 gap-y-8">
              <Section autoFocus title="O Vilão (A causa raiz)" objPath="problem.villain" value={script?.problem?.villain} placeholder="Ex: Impostos altos, software lento, sujeira..." onChange={updateScriptField} />
              <Section title="Problema Externo (A manifestação visível)" objPath="problem.external" value={script?.problem?.external} placeholder="Ex: A casa está sempre bagunçada..." onChange={updateScriptField} />
              <Section title="Problema Interno (A frustração emocional)" objPath="problem.internal" value={script?.problem?.internal} placeholder="Ex: Sinto que estou falhando como mãe/pai..." onChange={updateScriptField} />
              <Section title="Problema Filosófico (O porquê maior)" objPath="problem.philosophical" value={script?.problem?.philosophical} placeholder="Ex: Ninguém deveria perder tempo com X..." onChange={updateScriptField} />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
             <h3 className="text-3xl font-serif italic text-white flex items-center mb-8 drop-shadow-md">
                <span className="text-[#D97706] font-light mr-4 text-4xl">III.</span> 
                Até que Encontra Você (O Guia)
            </h3>
            <p className="text-white/60 mb-8 font-serif leading-relaxed">
              O herói está perdido até encontrar um Guia. Seu papel não é ser o herói, mas sim o Yoda para o Luke Skywalker. Como você se posiciona para guiar seu cliente?
            </p>
            <div className="grid grid-cols-2 gap-x-12">
              <Section autoFocus title="A Conexão (Empatia)" objPath="guide.empathy" value={script?.guide?.empathy} placeholder="Ex: Nós sabemos como é frustrante lidar com..." onChange={updateScriptField} />
              <Section title="A Credibilidade (Autoridade)" objPath="guide.competency" value={script?.guide?.competency} placeholder="Ex: Já ajudamos mais de 5.000 pessoas a..." onChange={updateScriptField} />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
             <h3 className="text-3xl font-serif italic text-white flex items-center mb-8 drop-shadow-md">
                <span className="text-[#D97706] font-light mr-4 text-4xl">IV & V.</span> 
                O Plano e O Chamado
            </h3>
            <p className="text-white/60 mb-8 font-serif leading-relaxed">
              O Guia entrega um plano para tirar o medo da compra e incentiva a ação.
            </p>
            <div className="grid grid-cols-2 gap-x-12 gap-y-8">
              <Section autoFocus title="Passos Claros (Processo)" objPath="plan.process" value={script?.plan?.process} placeholder="1. Agende uma call. 2. Receba o plano. 3. Execute e cresça." onChange={updateScriptField} />
              <Section title="Garantia (Acordo)" objPath="plan.agreement" value={script?.plan?.agreement} placeholder="Ex: Garantia de 30 dias de devolução." onChange={updateScriptField} />
              <Section title="Call to Action Matadora" objPath="cta.direct" value={script?.cta?.direct} placeholder="Ex: Comece Agora / Fale com Especialista" onChange={updateScriptField} />
              <Section title="Transição Suave (Isca Digital)" objPath="cta.transitional" value={script?.cta?.transitional} placeholder="Ex: Baixe nosso e-book grátis" onChange={updateScriptField} />
            </div>
          </div>
        );
      case 4:
         return (
          <div className="space-y-6">
             <h3 className="text-3xl font-serif italic text-white flex items-center mb-8 drop-shadow-md">
                <span className="text-[#D97706] font-light mr-4 text-4xl">VI & VII.</span> 
                As Consequências
            </h3>
            <p className="text-white/60 mb-8 font-serif leading-relaxed">
              O que está em jogo? Sem dor não há decisão, e sem visão de sucesso não há inspiração.
            </p>
            <div className="grid grid-cols-2 gap-x-12">
              <Section autoFocus title="O Risco do Fracasso" objPath="failure" value={script.failure} placeholder="Ex: Continuar perdendo clientes para a concorrência e estressado..." onChange={updateScriptField} />
              <Section title="O Oásis do Sucesso" objPath="success" value={script.success} placeholder="Ex: Faturar mais, ter previsibilidade e paz de espírito..." onChange={updateScriptField} />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
             <h3 className="text-3xl font-serif italic text-[#D97706] flex items-center mb-8 drop-shadow-md">
                <span className="text-[#D97706] font-light mr-4 text-4xl">VIII.</span> 
                A Transformação
            </h3>
            <p className="text-white/60 mb-8 font-serif leading-relaxed">
              Marcas icônicas mudam a identidade de quem as consome. Quem é o seu cliente antes e depois de interagir com você?
            </p>
            <div className="grid grid-cols-2 gap-x-12 gap-y-6 mb-8">
              <Section autoFocus title="Quem ele era antes (O Velho Eu)" objPath="transformation.from" value={script?.transformation?.from} placeholder="Ex: Inseguro, reativo e sobrecarregado." onChange={updateScriptField} />
              <Section title="Quem ele se torna (O Novo Eu)" objPath="transformation.to" value={script?.transformation?.to} placeholder="Ex: Líder seguro, proativo e confiante." onChange={updateScriptField} />
            </div>
            <div className="pt-8 border-t border-white/10">
              <Section title="Sua Ideia Controladora (O Lema)" objPath="controllingIdea" value={script?.controllingIdea} placeholder="Ex: Todo mundo merece um final feliz / Você no controle." onChange={updateScriptField} />
            </div>
          </div>
        );
      default: return null;
    }
  }

  return (
    <div className="max-w-4xl mx-auto w-full pb-24 text-white flex flex-col h-full min-h-[70vh]">
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-end justify-between">
        <div className="mb-6 md:mb-0">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D97706] mb-4">Capítulo 2</h3>
          <h2 className="text-5xl font-light italic font-serif text-white leading-tight mb-4 drop-shadow-lg">
            O Framework<br/> Narrativo
          </h2>
          <p className="text-base text-white/70 leading-relaxed font-serif max-w-xl">
            Siga a jornada. Cada passo é uma peça do seu BrandScript.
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
          ) : '✧ IA: Preencher Tudo'}
        </button>
      </div>

      {/* Progress Stepper */}
      <div className="mb-12 flex justify-between items-center relative isolation-auto">
         {/* Line behind steps */}
         <div className="absolute top-1/2 left-0 w-full h-px bg-white/10 -z-10 -translate-y-1/2"></div>
         {/* Active Line Progress */}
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
                  {step.roman}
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
              {renderStepContent()}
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
           Próxima Etapa <span className="ml-3">→</span>
        </button>
      </div>
    </div>
  );
}

