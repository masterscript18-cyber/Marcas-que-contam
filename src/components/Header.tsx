import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';

interface HeaderProps {
  projectStatus: string;
}

export default function Header({ projectStatus }: HeaderProps) {
  const { data, projects, createNewProject, switchProject, deleteProject } = useProject();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="h-20 border-b border-[#1C1A17]/10 flex items-center justify-between px-10 flex-shrink-0 z-50 bg-[#FAFAF8]/80 backdrop-blur-md sticky top-0">
      <div className="flex items-center space-x-6 relative">
          
        <div className="relative">
            <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-3 hover:opacity-70 transition-opacity"
            >
                <div className="w-9 h-9 rounded-full bg-[#1C1A17] text-[#FAFAF8] flex items-center justify-center font-bold text-sm font-serif italic">
                    {data.projectName ? data.projectName.charAt(0).toUpperCase() : 'P'}
                </div>
                <div className="text-left">
                    <p className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#D97706]">Projeto Atual</p>
                    <p className="text-sm font-medium text-[#1C1A17]">{data.projectName || 'Sem Nome'}</p>
                </div>
                <svg className={`w-4 h-4 text-[#1C1A17]/40 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            
            {dropdownOpen && (
                <div className="absolute top-full mt-2 w-72 bg-white border border-[#1C1A17]/10 shadow-2xl rounded-2xl py-2 z-50">
                    <p className="text-[10px] font-bold uppercase tracking-widest px-5 py-3 opacity-40 border-b border-[#1C1A17]/5">Seus Projetos ({projects.length})</p>
                    <div className="max-h-60 overflow-y-auto">
                        {projects.map(p => (
                            <div key={p.id} className="flex items-center justify-between px-3 py-1 hover:bg-[#FAFAF8] transition-colors group">
                                <button 
                                    onClick={() => { switchProject(p.id!); setDropdownOpen(false); }}
                                    className={`flex-1 text-left px-2 py-2 text-sm truncate rounded-lg ${data.id === p.id ? 'font-bold text-[#D97706] bg-[#D97706]/5' : 'font-medium text-[#1C1A17]'}`}
                                >
                                    {p.projectName || 'Projeto sem nome'}
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); deleteProject(p.id!); }}
                                    className="p-2 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                                    title="Excluir Projeto"
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        ))}
                        {projects.length === 0 && (
                            <p className="text-xs text-center py-6 opacity-50 font-medium">Nenhum projeto salvo.</p>
                        )}
                    </div>
                </div>
            )}
        </div>

        <div className="bg-white border border-[#1C1A17]/10 px-4 py-1.5 rounded-full flex items-center shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-widest mr-2 text-[#1C1A17]/50">
            Status:
          </span>
          <span className="text-xs font-semibold text-[#1C1A17]">{projectStatus}</span>
        </div>
      </div>
      <div className="flex items-center space-x-6">
        <button 
          onClick={createNewProject}
          className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#1C1A17]/60 hover:text-[#1C1A17] transition-colors"
        >
          + Novo Projeto
        </button>
        <button className="bg-[#1C1A17] text-[#FAFAF8] px-6 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-widest hover:bg-[#D97706] transition-colors shadow-sm">
          Exportar BrandBook
        </button>
      </div>
    </header>
  );
}
