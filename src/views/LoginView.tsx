import React, { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

interface LoginViewProps {
  onLogin: () => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      onLogin();
    } catch (err: any) {
      setError(err.message || "Erro ao conectar. Tente novamente.");
    }
  };

  return (
    <div className="w-full h-screen overflow-hidden flex bg-[#030303] text-white font-sans items-center justify-center relative">
      <div className="fixed inset-0 pointer-events-none opacity-[0.2] bg-[radial-gradient(white_1px,transparent_1px)] [background-size:24px_24px]"></div>
      
      <div className="w-full max-w-md bg-black/40 backdrop-blur-3xl p-16 rounded-[2.5rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] flex flex-col relative overflow-hidden z-10">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#D97706]/20 to-transparent pointer-events-none transition-opacity"></div>

        <div className="mb-12 text-center relative z-10">
          <h1 className="text-5xl font-light tracking-tight leading-tight italic font-serif mb-4 text-white drop-shadow-md">
            Marcas que <br />
            <span className="font-serif not-italic font-bold text-[#D97706]">Contam</span>
          </h1>
          <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#D97706] mt-8">
            Studio Exclusivo
          </p>
        </div>

        {error && (
            <div className="mb-8 p-4 bg-red-900/40 border border-red-500/50 rounded-xl text-xs text-red-200 text-center font-medium backdrop-blur-sm">
                {error}
            </div>
        )}

        <div className="flex justify-center relative z-10">
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white/5 border border-white/20 text-white rounded-full py-5 text-[11px] font-bold uppercase tracking-[0.15em] hover:bg-white/10 hover:border-white/40 hover:-translate-y-0.5 transition-all shadow-[0_0_20px_rgba(255,255,255,0.05)] flex items-center justify-center group"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 mr-3 bg-white rounded-full p-[2px] transition-transform group-hover:scale-110" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Google Workspace
          </button>
        </div>

        <div className="mt-12 text-center border-t border-white/10 pt-8 relative z-10">
          <p className="text-[10px] text-white/40 leading-relaxed font-serif uppercase tracking-widest">
            Acesso Restrito.<br/>
            Inteligência em Narrativas.
          </p>
        </div>
      </div>
    </div>
  );
}
