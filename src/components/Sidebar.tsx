import React from 'react';
import { Tab } from '../App';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const navItems: { id: Tab; label: string; desc: string }[] = [
    { id: 'diagnostico', label: 'Capítulo 1', desc: 'Diagnóstico' },
    { id: 'brandscript', label: 'Capítulo 2', desc: 'Script da Marca' },
    { id: 'estrategia', label: 'Capítulo 3', desc: 'Estratégia' },
    { id: 'criativos', label: 'Capítulo 4', desc: 'Ideação' },
    { id: 'conteudo', label: 'Capítulo 5', desc: 'Plano de Ação' },
  ];

  return (
    <aside className="w-[300px] border-r border-[#1C1A17]/10 flex flex-col flex-shrink-0 bg-[#FAFAF8] relative z-20">
      <div className="p-10 pb-8">
        <h1 className="text-3xl font-light tracking-tight leading-tight italic font-serif text-[#1C1A17]">
          Marcas que <br />
          <span className="font-bold not-italic">Contam</span>
        </h1>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] opacity-40">Sua Jornada</p>
      </div>

      <nav className="flex-1 px-6 overflow-y-auto pt-4 relative">
        {/* Subtle vertical line connecting chapters */}
        <div className="absolute left-[38px] top-8 bottom-12 w-px bg-[#1C1A17]/10 z-0"></div>

        <ul className="space-y-4 relative z-10">
          {navItems.map((item, index) => {
            const isActive = activeTab === item.id;
            const isPast = navItems.findIndex(i => i.id === activeTab) > index;
            
            return (
              <li
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`py-3 flex items-start cursor-pointer transition-all group`}
              >
                <div className={`w-10 flex flex-col items-center flex-shrink-0 mt-0.5`}>
                  <div className={`w-3 h-3 rounded-full border-2 transition-all duration-300 ${
                    isActive 
                      ? 'border-[#D97706] bg-[#D97706] scale-125' 
                      : isPast
                        ? 'border-[#1C1A17]/40 bg-[#1C1A17]/40'
                        : 'border-[#1C1A17]/20 bg-transparent group-hover:border-[#1C1A17]/40'
                  }`}></div>
                </div>
                
                <div className={`ml-2 transition-all duration-300 ${
                  isActive ? 'opacity-100 translate-x-1' : 'opacity-50 group-hover:opacity-80'
                }`}>
                  <span className="text-[10px] uppercase font-bold tracking-widest block mb-0.5" style={{ color: isActive ? '#D97706' : 'inherit' }}>
                    {item.label}
                  </span>
                  <span className={`text-base font-serif ${isActive ? 'italic font-medium' : 'font-normal'}`}>
                    {item.desc}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-8 border-t border-[#1C1A17]/10">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 rounded-full bg-[#1C1A17] text-[#FAFAF8] flex items-center justify-center text-sm font-serif italic">
            A
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">BuidDesigner</p>
            <p className="text-[10px] opacity-40 uppercase tracking-widest mt-0.5">
              Projeto Ativo
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
