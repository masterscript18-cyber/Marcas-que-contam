import React from 'react';

export default function EstrategiaMentorView() {
  return (
    <div className="max-w-4xl mx-auto w-full pb-24">
      <div className="mb-12">
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D97706] mb-4">Aprofundamento</h3>
        <h2 className="text-5xl font-light italic font-serif text-[#1C1A17] leading-tight mb-6">
          A Postura<br/> de Mentor
        </h2>
        <p className="text-base text-[#1C1A17]/70 leading-relaxed font-serif max-w-2xl">
          Sua marca constrói autoridade não tentando ser a estrela, mas sendo o guia. Entenda a psicologia do posicionamento do mentor.
        </p>
      </div>

      <div className="bg-white p-12 rounded-[2rem] border border-[#1C1A17]/5 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div>
            <h3 className="text-2xl font-serif italic mb-6 text-[#1C1A17]">A Jornada do Herói</h3>
            <p className="text-sm border-l-2 border-[#D97706]/30 pl-4 py-1 text-[#1C1A17]/70 mb-10 leading-relaxed font-serif">
              Para se posicionar como autoridade, sua marca precisa guiar o cliente desde o momento de frustração até o clímax do sucesso.
            </p>
            <ul className="space-y-8">
              <li className="flex items-start group">
                <div className="w-10 h-10 rounded-full bg-[#FAFAF8] text-[#D97706] flex items-center justify-center font-serif text-lg mr-6 shrink-0 border border-[#1C1A17]/5 group-hover:bg-[#1C1A17] group-hover:text-[#FAFAF8] transition-colors">I</div>
                <div>
                  <p className="font-serif text-lg mb-1 text-[#1C1A17]">Fase de Descoberta</p>
                  <p className="text-sm text-[#1C1A17]/60 leading-relaxed">O cliente busca soluções genéricas para dores agudas.</p>
                </div>
              </li>
              <li className="flex items-start group">
                <div className="w-10 h-10 rounded-full bg-[#FAFAF8] text-[#D97706] flex items-center justify-center font-serif text-lg mr-6 shrink-0 border border-[#1C1A17]/5 group-hover:bg-[#1C1A17] group-hover:text-[#FAFAF8] transition-colors">II</div>
                <div>
                  <p className="font-serif text-lg mb-1 text-[#1C1A17]">O Acordo</p>
                  <p className="text-sm text-[#1C1A17]/60 leading-relaxed">E-book, planilhas grátis ou checklists de alto valor.</p>
                </div>
              </li>
              <li className="flex items-start group">
                <div className="w-10 h-10 rounded-full bg-[#1C1A17] text-[#FAFAF8] flex items-center justify-center font-serif text-lg mr-6 shrink-0 shadow-md">III</div>
                <div>
                  <p className="font-serif text-lg mb-1 text-[#D97706]">O Chamado</p>
                  <p className="text-sm text-[#1C1A17]/60 leading-relaxed">Avaliação Gratuita, Diagnóstico ou Sessão Estratégica.</p>
                </div>
              </li>
            </ul>
          </div>
          
          <div className="bg-[#FAFAF8] p-10 rounded-[2rem] border border-[#1C1A17]/5">
             <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#D97706] mb-8 block">Arsenal do Mentor</span>
             <div className="space-y-6">
               <div className="bg-white p-6 rounded-[1.5rem] border border-[#1C1A17]/5 hover:shadow-md transition-shadow">
                 <p className="text-[10px] font-bold uppercase tracking-widest mb-3 text-[#1C1A17]/40">Empatia + Autoridade</p>
                 <p className="text-base italic font-serif leading-relaxed text-[#1C1A17]">"Nós sabemos como é doloroso trabalhar 14h por dia e não ver a empresa crescer. Por isso, desenvolvemos um método que já funcionou para 500 outras empresas no seu estágio."</p>
               </div>
               <div className="bg-white p-6 rounded-[1.5rem] border border-[#1C1A17]/5 hover:shadow-md transition-shadow">
                 <p className="text-[10px] font-bold uppercase tracking-widest mb-3 text-[#1C1A17]/40">Prova do Herói</p>
                 <p className="text-base italic font-serif leading-relaxed text-[#1C1A17]">Em seus Cases de Sucesso, posicione seu cliente sempre como a Estrela que venceu; você foi apenas o mestre (Yoda) que entregou o sabre de luz (Ferramenta).</p>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
