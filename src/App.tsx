/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars, OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import BrandScriptView from './views/BrandScriptView';
import DiagnosticoView from './views/DiagnosticoView';
import EstrategiaView from './views/EstrategiaView';
import CriativosIAView from './views/CriativosIAView';
import PlanoConteudoView from './views/PlanoConteudoView';
import LoginView from './views/LoginView';
import SettingsView from './views/SettingsView';
import AIAssistant from './components/AIAssistant';
import { useProject } from './context/ProjectContext';
import * as THREE from 'three';

export type Tab = 'diagnostico' | 'brandscript' | 'estrategia' | 'criativos' | 'conteudo' | 'settings';

// Fundo Imersivo GSAP / Three.js
function StarfieldBackground({ activeTab }: { activeTab: Tab }) {
  const starsRef = useRef<THREE.Points>(null);
  const { camera } = useThree();
  
  useFrame(({ clock }) => {
    if (starsRef.current) {
      starsRef.current.rotation.y = clock.getElapsedTime() * 0.05;
      starsRef.current.rotation.x = clock.getElapsedTime() * 0.02;
    }
  });

  useEffect(() => {
    // Definir posições de câmera baseadas na aba ativa, criando uma verdadeira jornada 3D
    const positions: Record<Tab, {x:number, y:number, z:number}> = {
      'diagnostico': { x: 0, y: 0, z: 1 },
      'brandscript': { x: 5, y: -2, z: 2 },
      'estrategia': { x: -3, y: 4, z: 1.5 },
      'criativos': { x: 2, y: 5, z: 3 },
      'conteudo': { x: 0, y: 0, z: 5 },
      'settings': { x: 0, y: 10, z: 0 }
    };

    const targetPos = positions[activeTab];

    gsap.to(camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 2.5,
      ease: "power3.inOut"
    });
  }, [activeTab, camera]);

  return (
    <group ref={starsRef}>
      <Stars radius={50} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
    </group>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('diagnostico');
  const [showAi, setShowAi] = useState(false);
  const { data, user, isAdmin } = useProject();

  const tabs: { id: Tab; title: string; subtitle: string }[] = [
    { id: 'diagnostico', title: 'Diagnóstico', subtitle: 'Capítulo I' },
    { id: 'brandscript', title: 'BrandScript', subtitle: 'Capítulo II' },
    { id: 'estrategia', title: 'Estratégia', subtitle: 'Capítulo III' },
    { id: 'criativos', title: 'Criativos', subtitle: 'Capítulo IV' },
    { id: 'conteudo', title: 'Plano', subtitle: 'Capítulo V' }
  ];

  if (isAdmin) {
      tabs.push({ id: 'settings', title: 'Biblioteca', subtitle: 'Admin' });
  }

  if (!user) {
    return <LoginView onLogin={() => {}} />;
  }

  const renderView = () => {
    switch(activeTab) {
      case 'diagnostico': return <DiagnosticoView key="diag" />;
      case 'brandscript': return <BrandScriptView key="brand" />;
      case 'estrategia': return <EstrategiaView key="estrat" />;
      case 'criativos': return <CriativosIAView key="criat" />;
      case 'conteudo': return <PlanoConteudoView key="cont" />;
      case 'settings': return <SettingsView key="sett" />;
      default: return <DiagnosticoView key="diag" />;
    }
  };

  return (
    <div className="w-full h-screen overflow-hidden flex bg-[#030303] text-[#F3F4F6] font-sans selection:bg-[#D97706]/40 selection:text-white relative">
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 1] }}>
          <StarfieldBackground activeTab={activeTab} />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </div>
      
      {/* Overlay de gradiente */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(217,119,6,0.1),_transparent_50%)] pointer-events-none"></div>

      {/* Navegação Principal */}
      <nav className="fixed top-0 left-0 w-full h-24 z-30 px-12 flex items-center justify-between border-b border-white/5 bg-black/40 backdrop-blur-3xl">
        <div className="flex items-center space-x-12">
          <h1 className="text-2xl font-light tracking-widest italic font-serif text-white flex items-center">
            <span className="text-[#D97706] mr-2">✦</span>
            M<span className="text-[#D97706]">QC</span>
          </h1>
          <div className="flex space-x-8">
            {tabs.map((t) => (
              <button 
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`group flex flex-col items-start transition-all ${activeTab === t.id ? 'opacity-100' : 'opacity-40 hover:opacity-80'}`}
              >
                <span className={`text-[9px] uppercase tracking-[0.2em] font-bold mb-1 transition-colors ${activeTab === t.id ? 'text-[#D97706]' : 'text-white/60'}`}>{t.subtitle}</span>
                <span className="text-xs font-medium tracking-wide">{t.title}</span>
                <div className={`h-px w-full mt-2 transition-all duration-500 bg-gradient-to-r from-[#D97706] to-transparent ${activeTab === t.id ? 'opacity-100' : 'opacity-0 translate-y-2'}`}></div>
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center space-x-6 relative group cursor-pointer">
           <div className="text-right">
             <div className="text-[9px] uppercase tracking-widest text-[#D97706] opacity-80">{data.status || 'Projeto Ativo'}</div>
             <div className="text-sm font-medium opacity-90">{data.projectName || 'Sem Nome'}</div>
           </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto relative z-10 pt-36 pb-24 scroll-smooth custom-scrollbar">
        <div className="max-w-5xl mx-auto px-10 w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 40, scale: 0.98, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -40, scale: 0.98, filter: 'blur(10px)' }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                {/* 
                   A dark theme container wrapper around the views.
                   Since we moved to a black background, the views might still contain white backgrounds.
                   We'll need to adapt the child views or provide a global CSS override.
                */}
                <div className="dark-theme-wrapper">
                  {renderView()}
                </div>
              </motion.div>
            </AnimatePresence>
        </div>
      </main>

      {/* Floating AI Panel */}
      <AnimatePresence>
        {showAi && (
          <motion.div 
            initial={{ opacity: 0, x: 50, scale: 0.95, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: 50, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-8 top-32 bottom-8 z-40 w-[420px] shadow-[0_30px_100px_-15px_rgba(0,0,0,0.8)] rounded-3xl overflow-hidden border border-white/10 bg-[#0A0A0A]/60 backdrop-blur-2xl flex flex-col"
          >
            <AIAssistant />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating AI Button */}
      <button 
        onClick={() => setShowAi(!showAi)}
        className={`fixed bottom-8 right-8 z-50 h-14 px-6 rounded-full flex items-center space-x-3 shadow-[0_0_40px_rgba(217,119,6,0.2)] transition-all duration-500 border ${
          showAi 
            ? 'bg-[#D97706] text-[#030303] border-transparent scale-95' 
            : 'bg-black/40 backdrop-blur-xl text-white border-white/20 hover:border-[#D97706]/50 hover:bg-[#D97706]/10 hover:shadow-[0_0_60px_rgba(217,119,6,0.4)]'
        }`}
      >
        <span className="font-serif italic text-lg">{showAi ? '✕' : '✧'}</span>
        <span className="font-medium tracking-wide text-xs">{showAi ? 'Fechar Oráculo' : 'Consultar Oráculo'}</span>
      </button>

    </div>
  );
}
