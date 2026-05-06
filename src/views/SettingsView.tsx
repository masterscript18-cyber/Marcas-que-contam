import React, { useState, useEffect, useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { collection, addDoc, onSnapshot, serverTimestamp, deleteDoc, doc, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { Book, Trash2, Upload, Loader2, Info } from 'lucide-react';

interface KnowledgeDoc {
  id: string;
  title: string;
  sizeBytes: number;
  uploadedAt: any;
}

export default function SettingsView() {
  const { user, isAdmin } = useProject();
  const [docs, setDocs] = useState<KnowledgeDoc[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'knowledge_base'));
    const unsub = onSnapshot(q, (snapshot) => {
      const list: KnowledgeDoc[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as KnowledgeDoc);
      });
      setDocs(list);
    });
    return () => unsub();
  }, [isAdmin]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/plain') {
        alert("Por favor, envie apenas arquivos .txt. Essa é a forma mais rápida e barata de compartilhar conhecimento com a IA.");
        return;
    }

    if (file.size > 1000000) { // Keep under 1MB per file for safety
        alert("O arquivo é muito grande. Para arquivos do Knowledge Base, divida em partes menores de 1MB.");
        return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
        const textContent = event.target?.result as string;
        try {
            await addDoc(collection(db, 'knowledge_base'), {
                title: file.name,
                content: textContent,
                sizeBytes: file.size,
                uploadedBy: user?.uid,
                uploadedAt: serverTimestamp()
            });
        } catch (error) {
            console.error(error);
            alert("Erro ao enviar o livro.");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };
    reader.readAsText(file);
  };

  const handleDelete = async (docId: string) => {
      if (confirm("Tem certeza que deseja deletar este material? A IA não terá mais acesso a ele.")) {
          await deleteDoc(doc(db, 'knowledge_base', docId));
      }
  };

  if (!isAdmin) {
      return (
          <div className="flex items-center justify-center h-full text-white/50">
              Acesso negado. Apenas o Arquétipo Mago (Admin) pode acessar a biblioteca.
          </div>
      );
  }

  return (
    <div className="max-w-4xl mx-auto w-full pb-24 text-white flex flex-col h-full min-h-[70vh]">
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-end justify-between">
        <div className="mb-6 md:mb-0">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[#D97706] mb-4">Central de Sabedoria</h3>
          <h2 className="text-5xl font-light italic font-serif text-white leading-tight mb-4 drop-shadow-lg">
            A Biblioteca do<br/> Oráculo
          </h2>
          <p className="text-base text-white/70 leading-relaxed font-serif max-w-xl">
            Faça upload de livros, manuais e transcrições em <span className="font-bold text-white">formato .txt</span>. 
            Todas as respostas geradas pela IA consultarão este banco de conhecimento primeiro.
          </p>
        </div>
        
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className={`h-12 px-8 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all shadow-[0_0_40px_rgba(217,119,6,0.2)] flex items-center justify-center shrink-0 ${
            isUploading ? 'bg-white/5 text-white/30 cursor-not-allowed' : 'bg-gradient-to-r from-[#D97706] to-[#b45309] text-white hover:from-[#f59e0b] hover:to-[#D97706] hover:-translate-y-0.5'
          }`}
        >
          {isUploading ? (
              <span className="flex items-center">
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Indexando...
              </span>
          ) : (
              <span className="flex items-center">
                 <Upload size={16} className="mr-2" />
                 Adicionar Livro (.txt)
              </span>
          )}
        </button>
        <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".txt,text/plain"
        />
      </div>

      <div className="bg-[#D97706]/10 border border-[#D97706]/30 p-6 rounded-2xl flex items-center mb-10 text-[#D97706]">
          <Info className="mr-4 flex-shrink-0" />
          <p className="text-sm">
              Esta é uma funcionalidade global: Assim que enviada, nossa IA passará a instruir, guiar e corrigir
              todos os usuários do sistema com base nestes livros. Recomendamos o envio apenas de arquivos de texto (.txt) 
              para melhor extração de sabedoria em milissegundos.
          </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
          {docs.length === 0 && !isUploading && (
              <div className="col-span-full border border-dashed border-white/20 rounded-[2rem] p-12 flex flex-col justify-center items-center text-center bg-white/5 opacity-60">
                 <Book size={48} className="mb-4 text-white/40" />
                 <h4 className="text-lg font-serif italic mb-2">A Biblioteca está vazia.</h4>
                 <p className="text-sm font-serif text-white/50">O Oráculo ainda precisa de sabedoria em formato TXT.</p>
              </div>
          )}

          {docs.map(doc => (
              <motion.div 
                 key={doc.id}
                 initial={{ opacity: 0, scale: 0.9 }}
                 animate={{ opacity: 1, scale: 1 }}
                 className="bg-black/40 backdrop-blur-3xl p-6 py-8 rounded-[2rem] border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] flex flex-col group hover:border-[#D97706]/40 transition-colors"
              >
                  <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#D97706] mb-4 flex items-center justify-between">
                      <span className="flex items-center"><Book size={14} className="mr-2" /> Indexado</span>
                      <button onClick={() => handleDelete(doc.id)} className="text-white/20 hover:text-red-400 transition-colors">
                          <Trash2 size={16} />
                      </button>
                  </div>
                  <h4 className="text-lg font-serif italic text-white/90 leading-snug drop-shadow-sm mb-4 line-clamp-2" title={doc.title}>
                      {doc.title.replace('.txt', '')}
                  </h4>
                  <div className="mt-auto text-xs text-white/40 font-mono">
                      {(doc.sizeBytes / 1024).toFixed(1)} KB
                  </div>
              </motion.div>
          ))}
      </div>
    </div>
  );
}
