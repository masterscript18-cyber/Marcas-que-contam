import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { generateCreativeImage } from '../lib/gemini';

export default function CriativosIAView() {
  const { data } = useProject();
  const [prompt, setPrompt] = useState('Ex: Um casal jovem sorrindo no escritório de casa, estilo fotográfico de alta qualidade, iluminação dourada.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setErrorMsg('');
    try {
      const finalPrompt = `${prompt}. Professional photography, clear lighting.`;
      const base64Image = await generateCreativeImage(finalPrompt);
      if (base64Image) {
          setGeneratedImages(prev => [base64Image, ...prev]);
      } else {
          setErrorMsg('A IA não retornou nenhuma imagem válida.');
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || 'Ocorreu um erro ao gerar a imagem. Talvez o prompt tenha sido bloqueado.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full pb-24 text-white">
      <div className="mb-12">
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D97706] mb-4">Capítulo 4</h3>
        <h2 className="text-5xl font-light italic font-serif text-white leading-tight mb-6 drop-shadow-lg">
          Ideação Vizual<br/> e Criativos
        </h2>
        <p className="text-base text-white/70 leading-relaxed font-serif max-w-2xl">
          Seu cliente precisa conseguir *visualizar* o sucesso. Nossa IA cria peças focadas no "Resultado Desejado" da sua marca para inspirar sua equipe de design.
        </p>
      </div>

      <div className="bg-black/40 backdrop-blur-3xl p-10 rounded-[2rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] flex flex-col group">
        <div className="space-y-8">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-3 group-focus-within:text-[#D97706] transition-colors">
            Direção de Arte (Para a IA)
          </label>
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] p-6 outline-none focus:border-[#D97706] focus:bg-white/10 transition-all text-base font-serif leading-relaxed text-white placeholder-white/30 resize-none"
            placeholder="Descreva visualmente o Sucesso do seu herói..."
          ></textarea>

          {errorMsg && <p className="text-xs text-red-400 font-bold px-4">{errorMsg}</p>}

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt}
            className={`w-full py-5 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] transition-all shadow-[0_0_40px_rgba(217,119,6,0.2)] flex items-center justify-center ${
              isGenerating || !prompt
                ? 'bg-white/5 text-white/30 cursor-not-allowed'
                : 'bg-gradient-to-r from-[#D97706] to-[#b45309] text-white hover:from-[#f59e0b] hover:to-[#D97706] hover:shadow-[0_0_60px_rgba(217,119,6,0.5)]'
            }`}
          >
            {isGenerating ? (
              <span className="flex items-center">
                <span className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white/80 animate-spin mr-3"></span>
                Renderizando Arte...
              </span>
            ) : (
              '✧ Gerar Imagem Direcional'
            )}
          </button>
        </div>
      </div>
      
      {generatedImages.length > 0 && (
        <div className="mt-12 bg-black/40 backdrop-blur-3xl p-10 rounded-[2rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] animate-fade-in-up">
           <h3 className="text-xl font-serif italic text-white mb-8 drop-shadow-md">Galeria de Inspirações</h3>
           
           <div className="grid grid-cols-2 gap-8">
              {generatedImages.map((src, idx) => (
                  <div key={idx} className="relative group rounded-[2rem] overflow-hidden border border-white/10 shadow-sm aspect-square bg-black/50">
                    <img src={src} alt={`Gerado ${idx}`} className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500" />
                    
                    {/* Hover state for download */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center backdrop-blur-sm">
                        <a href={src} download={`criativo_brand_${idx}.jpg`} className="px-8 py-3 bg-white text-black text-[11px] font-bold uppercase tracking-widest rounded-full hover:bg-[#D97706] hover:text-white transition-colors">
                            Download HD
                        </a>
                    </div>
                  </div>
              ))}
           </div>
        </div>
      )}
    </div>
  );
}
