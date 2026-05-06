import React, { useState, useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { analyzeBrand } from '../lib/gemini';
import { motion, AnimatePresence } from 'motion/react';

export default function DiagnosticoView() {
  const { data, updateField } = useProject();
  const [website, setWebsite] = useState(data.website || '');
  const [projectName, setProjectName] = useState(data.projectName || '');
  const [manualContext, setManualContext] = useState('');
  const [files, setFiles] = useState<{ mimeType: string, data: string, name: string }[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // If we already have a diagnosis and aren't analyzing, we can show the results directly.
  const [step, setStep] = useState(data.diagnostico && !data.diagnostico.error ? 4 : 0);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;
    
    let totalSize = files.reduce((acc, currentFile) => acc + (currentFile.data.length * (3/4)), 0);
    const maxSize = 20 * 1024 * 1024; // 20 MB max payload for safety (allows base64 inflation)

    Array.from(selectedFiles).forEach((file: File) => {
        if (totalSize + file.size > maxSize) {
            alert(`O arquivo ${file.name} faria o payload exceder o limite de 20MB da IA. Ele foi ignorado.`);
            return;
        }
        totalSize += file.size;

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64Str = (event.target?.result as string).split(',')[1];
            setFiles(prev => [...prev, { name: file.name, mimeType: file.type, data: base64Str }]);
        };
        reader.readAsDataURL(file);
    });
  };

  const removeFile = (index: number) => {
      setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setStep(3); // Analyzing step
    updateField('status', `O Oráculo está decifrando a sua marca...`);
    updateField('projectName', projectName);
    updateField('website', website);

    try {
      const diagnosis = await analyzeBrand({
          projectName,
          website,
          manualContext,
          files,
          projectData: data
      });
      
      updateField('diagnostico', diagnosis);
      if (diagnosis.error) {
          updateField('status', 'A Visão falhou. Informações Insuficientes.');
          setStep(0); // go back to start
      } else {
          updateField('status', 'A Verdade foi revelada.');
          setStep(4);
      }
    } catch (e) {
      console.error(e);
      updateField('status', 'A conexão falhou.');
      setStep(0);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const nextStep = () => { if (step < 2) setStep(s => s + 1); };
  const prevStep = () => { if (step > 0) setStep(s => s - 1); };

  return (
    <div className="max-w-4xl mx-auto w-full pb-24 text-white flex flex-col h-full min-h-[70vh]">
      <div className="mb-8">
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D97706] mb-4">Capítulo 1</h3>
        <h2 className="text-5xl font-light italic font-serif text-white leading-tight mb-4 drop-shadow-lg">
          Qual é o Ponto de Partida<br/> da sua Marca?
        </h2>
        <p className="text-base text-white/70 leading-relaxed font-serif max-w-2xl">
          Para descobrirmos a verdadeira essência do que você constrói, complete os fragmentos abaixo.
        </p>
      </div>

      <div className="flex-1 relative flex flex-col justify-center min-h-[400px]">
         <AnimatePresence mode="wait">
            
            {step === 0 && (
                <motion.div 
                    key="step-0"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    className="w-full max-w-2xl mx-auto"
                >
                    <h3 className="text-4xl font-serif italic mb-8">Como o mundo chama a sua marca?</h3>
                    <input
                        autoFocus
                        type="text"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && projectName && nextStep()}
                        className="w-full bg-transparent border-b-2 border-white/20 pb-4 outline-none focus:border-[#D97706] transition-all text-5xl font-light font-serif text-white placeholder-white/30 rounded-none px-0"
                        placeholder="O nome da sua obra..."
                    />
                    <div className="mt-12 flex items-center justify-between">
                         <div className="text-white/30 text-sm tracking-widest font-bold uppercase">Passo 1 de 3</div>
                         <button 
                            onClick={nextStep}
                            disabled={!projectName}
                            className={`px-8 py-3 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(255,255,255,0.05)] ${
                                projectName ? 'bg-white text-black hover:bg-[#D97706] hover:text-white hover:shadow-[0_0_30px_rgba(217,119,6,0.5)]' : 'bg-white/5 text-white/20 cursor-not-allowed'
                            }`}
                         >
                             Continuar <span className="ml-2">→</span>
                         </button>
                    </div>
                </motion.div>
            )}

            {step === 1 && (
                <motion.div 
                    key="step-1"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    className="w-full max-w-2xl mx-auto"
                >
                    <h3 className="text-4xl font-serif italic mb-8">Onde as pessoas encontram você?</h3>
                    <p className="text-white/50 mb-8 font-serif text-lg">O seu domínio digital. Se ainda não tiver, não se preocupe, deixe em branco.</p>
                    <input
                        autoFocus
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && nextStep()}
                        className="w-full bg-transparent border-b-2 border-white/20 pb-4 outline-none focus:border-[#D97706] transition-all text-4xl font-light font-serif text-white placeholder-white/30 rounded-none px-0"
                        placeholder="ex: marcasquecontam.com"
                    />
                    <div className="mt-12 flex items-center justify-between">
                         <button onClick={prevStep} className="text-white/40 hover:text-white uppercase tracking-widest text-[10px] font-bold px-4 py-2 border border-transparent hover:border-white/20 rounded-full transition-all">← Voltar</button>
                         <div className="text-white/30 text-sm tracking-widest font-bold uppercase">Passo 2 de 3</div>
                         <button 
                            onClick={nextStep}
                            className="px-8 py-3 bg-white text-black hover:bg-[#D97706] hover:text-white shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(217,119,6,0.5)] rounded-full text-[11px] font-bold uppercase tracking-widest transition-all"
                         >
                             {website ? 'Continuar' : 'Pular Etapa'} <span className="ml-2">→</span>
                         </button>
                    </div>
                </motion.div>
            )}

            {step === 2 && (
                <motion.div 
                    key="step-2"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    className="w-full max-w-4xl mx-auto bg-black/40 backdrop-blur-3xl p-12 rounded-[2.5rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)]"
                >
                   <h3 className="text-4xl font-serif italic mb-6">Manifesto & Documentação</h3>
                   <p className="text-white/60 mb-10 font-serif max-w-2xl leading-relaxed text-lg">
                     Nossa IA consegue extrair a essência da sua marca a partir de uma apresentação PDF ou de uma simples descrição. Diga-nos quem você ajuda e como.
                   </p>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                     <div className="group h-full flex flex-col">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-4 group-focus-within:text-[#D97706] transition-colors">
                          Sua História (Opcional)
                        </label>
                        <textarea
                          autoFocus
                          value={manualContext}
                          onChange={(e) => setManualContext(e.target.value)}
                          className="w-full flex-1 min-h-[220px] bg-white/5 border border-white/10 rounded-[2rem] p-6 outline-none focus:border-[#D97706] focus:bg-white/10 transition-all text-base text-white/90 resize-none font-serif leading-relaxed placeholder-white/20"
                          placeholder="Resuma o que a marca faz, qual dor ela resolve e qual é o seu maior diferencial hoje..."
                        />
                     </div>

                     <div className="group">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-4 transition-colors">
                          Arquivos Ancestrais
                        </label>
                        <div 
                            className="border border-dashed border-white/20 rounded-[2rem] p-8 flex flex-col justify-center items-center cursor-pointer hover:border-[#D97706] hover:bg-[#D97706]/10 transition-all h-[220px] bg-white/5"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <span className="text-4xl mb-3 opacity-40 font-serif italic text-white">+</span>
                            <span className="text-xs font-bold tracking-widest uppercase text-white/60">Anexar PDF / JPG</span>
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                onChange={handleFileUpload} 
                                className="hidden" 
                                multiple 
                                accept=".pdf,image/jpeg,image/png"
                            />
                        </div>
                        {files.length > 0 && (
                            <div className="mt-4 space-y-2">
                                {files.map((file, i) => (
                                    <div key={i} className="flex justify-between items-center text-[11px] font-bold tracking-widest uppercase bg-white/10 px-4 py-3 rounded-full border border-white/20 shadow-sm">
                                        <span className="truncate max-w-[200px] text-white/70">{file.name}</span>
                                        <button onClick={() => removeFile(i)} className="text-[#D97706] hover:text-red-400 transition-colors p-1">✕</button>
                                    </div>
                                ))}
                            </div>
                        )}
                     </div>
                   </div>

                   <div className="mt-12 flex items-center justify-between border-t border-white/10 pt-8">
                         <button onClick={prevStep} className="text-white/40 hover:text-white uppercase tracking-widest text-[10px] font-bold px-4 py-2 border border-transparent hover:border-white/20 rounded-full transition-all">← Voltar</button>
                         <button 
                            onClick={handleAnalyze}
                            className="px-10 py-4 bg-gradient-to-r from-[#D97706] to-[#b45309] text-white rounded-full text-[12px] font-bold uppercase tracking-[0.2em] transition-all hover:scale-105 shadow-[0_0_40px_rgba(217,119,6,0.3)] hover:shadow-[0_0_60px_rgba(217,119,6,0.6)]"
                         >
                             Mergulhar no Diagnóstico
                         </button>
                    </div>
                </motion.div>
            )}

            {step === 3 && (
                <motion.div 
                    key="step-3"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full flex justify-center items-center flex-col min-h-[400px]"
                >
                    <div className="w-24 h-24 rounded-full border-t-2 border-l-2 border-[#D97706] animate-spin mb-8 shadow-[0_0_50px_rgba(217,119,6,0.4)]"></div>
                    <h3 className="text-2xl font-serif italic text-[#D97706] tracking-wide animate-pulse drop-shadow-md">
                        Acessando a essência narrativa...
                    </h3>
                </motion.div>
            )}

            {step === 4 && data.diagnostico && (
                <motion.div 
                    key="step-4"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full"
                >
                    <div className="flex justify-between items-end mb-12 border-b border-white/10 pb-6">
                        <h3 className="text-3xl font-serif italic text-white drop-shadow-md">
                            <span className="text-[#D97706]">O Veredito</span> sobre {projectName}
                        </h3>
                        <button onClick={() => setStep(0)} className="text-[10px] uppercase font-bold tracking-widest text-white/40 hover:text-white transition-colors border border-transparent hover:border-white/20 rounded-full px-4 py-2">
                            Refazer Diagnóstico
                        </button>
                    </div>

                    {data.diagnostico.error && (
                        <div className="bg-red-900/40 border border-red-500/50 p-8 rounded-[2rem] backdrop-blur-xl">
                            <div className="text-[10px] uppercase font-bold tracking-widest text-red-400 mb-3 block">
                               Alerta de Consistência
                            </div>
                            <p className="text-sm font-medium text-red-200 leading-relaxed font-serif">{data.diagnostico.error}</p>
                        </div>
                    )}

                    {!data.diagnostico.error && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            {/* Coluna 1: Diagnóstico de Posicionamento */}
                            <div className="space-y-8">
                                <div className="bg-black/40 backdrop-blur-3xl border border-[#D97706]/30 p-10 rounded-[2.5rem] relative overflow-hidden group hover:border-[#D97706]/60 transition-colors shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#D97706]/20 to-transparent pointer-events-none transition-opacity"></div>
                                    <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#D97706] mb-6 flex items-center">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mr-3 animate-pulse"></span>
                                        Ponto Cego da Narrativa
                                    </div>
                                    <p className="text-xl font-serif italic text-white/90 leading-relaxed drop-shadow-sm">{data.diagnostico.blindSpot}</p>
                                </div>

                                <div className="bg-white/5 backdrop-blur-3xl border border-white/10 p-10 rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
                                    <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/50 mb-8 border-b border-white/5 pb-4">
                                        Alinhamento de Arquétipo
                                    </div>
                                    <div className="mb-8">
                                        <span className="text-[9px] uppercase tracking-[0.15em] text-white/30 block mb-2">Manifestação Atual</span>
                                        <p className="text-base text-white/70 font-medium font-serif">{data.diagnostico.currentArchetype}</p>
                                    </div>
                                    <div>
                                        <span className="text-[9px] uppercase tracking-[0.15em] text-[#D97706]/80 block mb-2">Ideal Recomendado</span>
                                        <p className="text-2xl font-serif italic text-[#D97706]">{data.diagnostico.recommendedArchetype}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Coluna 2: Informações Extraídas */}
                            {data.diagnostico.extractedInfo && (
                                <div className="bg-black/60 backdrop-blur-3xl p-10 rounded-[2.5rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
                                    <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/50 mb-8 border-b border-white/5 pb-4">
                                        A Verdade Extraída
                                    </div>
                                    
                                    <div className="space-y-10">
                                        <div>
                                            <span className="text-[9px] font-bold text-[#D97706]/70 uppercase tracking-[0.2em] block mb-3">Tese do Negócio</span>
                                            <p className="text-sm font-medium text-white/80 leading-relaxed font-serif">{data.diagnostico.extractedInfo.resumo}</p>
                                        </div>
                                        <div>
                                            <span className="text-[9px] font-bold text-[#D97706]/70 uppercase tracking-[0.2em] block mb-3">Quem é o Herói</span>
                                            <p className="text-sm font-medium text-white/80 leading-relaxed font-serif">{data.diagnostico.extractedInfo.publicoAlvo}</p>
                                        </div>
                                        <div>
                                            <span className="text-[9px] font-bold text-[#D97706]/70 uppercase tracking-[0.2em] block mb-3">O Pilar Insubstituível</span>
                                            <p className="text-sm font-medium text-white/80 leading-relaxed font-serif">{data.diagnostico.extractedInfo.diferencial}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </motion.div>
            )}
         </AnimatePresence>
      </div>
    </div>
  );
}
