import React, { useState, useEffect, useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { generateAssistantReply } from '../lib/gemini';
import { Paperclip, X } from 'lucide-react';

export default function AIAssistant() {
  const { data } = useProject();
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'agent',
      type: 'agent',
      content:
        'Olá! Eu sou o Mentor. Adicione seus livros ou materiais em anexo (📎) para que eu possa basear minhas respostas estritamente neles, ou pergunte sobre sua marca.',
    }
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [chatFiles, setChatFiles] = useState<{ mimeType: string, data: string, name: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;
    
    let totalSize = chatFiles.reduce((acc, currentFile) => acc + (currentFile.data.length * (3/4)), 0);
    const maxSize = 20 * 1024 * 1024; // 20 MB max payload

    Array.from(selectedFiles).forEach((file: File) => {
        if (totalSize + file.size > maxSize) {
            alert(`O arquivo ${file.name} faria o payload exceder 20MB. Ele foi ignorado.`);
            return;
        }
        totalSize += file.size;

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64Str = (event.target?.result as string).split(',')[1];
            setChatFiles(prev => [...prev, { name: file.name, mimeType: file.type, data: base64Str }]);
        };
        reader.readAsDataURL(file);
    });
    
    // Clear input
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
      setChatFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if (!inputMsg.trim() && chatFiles.length === 0) return;
    
    let userText = inputMsg;
    if (chatFiles.length > 0) {
        userText += `\n[Anexos: ${chatFiles.map(f => f.name).join(', ')}]`;
    }

    const userMsg = { id: Date.now(), role: 'user', type: 'user', content: userText };
    setMessages((prev) => [...prev, userMsg]);
    setInputMsg('');
    setIsTyping(true);

    // Save current files for this request, then clear the input area files
    const filesToSend = [...chatFiles];
    setChatFiles([]);

    try {
        const historyData = messages.map(m => ({ role: m.role, content: m.content }));
        historyData.push({ role: 'user', content: userText });
        
        const contextText = JSON.stringify(data);
        
        const reply = await generateAssistantReply(historyData, contextText, filesToSend.length > 0 ? filesToSend : undefined);
        
        setMessages((prev) => [
            ...prev,
            {
                id: Date.now() + 1,
                role: 'agent',
                type: 'agent',
                content: reply,
            },
        ]);
    } catch (e) {
        console.error(e);
        setMessages((prev) => [
            ...prev,
            {
                id: Date.now() + 1,
                role: 'agent',
                type: 'agent',
                content: "Desculpe, ocorreu um erro ao processar sua mensagem ou o arquivo era muito grande.",
            },
        ]);
    } finally {
        setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent relative">
      <div className="bg-black/80 backdrop-blur-3xl p-5 flex flex-shrink-0 items-center space-x-3 border-b border-white/10 z-10">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D97706] to-[#b45309] text-white flex items-center justify-center italic font-bold font-serif text-xl shadow-[0_0_15px_rgba(217,119,6,0.5)]">
          &nbsp;O
        </div>
        <div>
          <h3 className="text-white text-sm font-bold tracking-wide drop-shadow-md">
            O Oráculo
          </h3>
          <p className="text-[#D97706]/80 text-[9px] uppercase tracking-widest mt-0.5">
            Acompanhando sua jornada
          </p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 p-5 space-y-5 overflow-y-auto flex flex-col scroll-smooth z-0 custom-scrollbar">
        {messages.map((msg) => {
          if (msg.type === 'agent') {
            return (
              <div
                key={msg.id}
                className="bg-black/40 backdrop-blur-xl p-4 rounded-2xl rounded-tl-sm border border-white/10 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.5)] max-w-[90%]"
              >
                <p
                  className="text-[13px] leading-relaxed text-white/90"
                  dangerouslySetInnerHTML={{
                    __html: msg.content.replace(
                      /\*\*(.*?)\*\*/g,
                      '<strong class="text-[#D97706] font-semibold drop-shadow-sm">$1</strong>'
                    ).replace(/\n/g, '<br/>'),
                  }}
                ></p>
              </div>
            );
          }
          if (msg.type === 'user') {
            return (
              <div
                key={msg.id}
                className="bg-gradient-to-br from-[#D97706] to-[#b45309] text-white p-4 rounded-2xl rounded-tr-sm self-end max-w-[85%] shadow-[0_10px_30px_-5px_rgba(217,119,6,0.3)] border border-white/20"
              >
                <p className="text-[13px] leading-relaxed opacity-90 font-medium whitespace-pre-wrap">{msg.content}</p>
              </div>
            );
          }
          return null;
        })}
        {isTyping && (
             <div className="bg-black/40 backdrop-blur-xl p-4 rounded-2xl rounded-tl-sm border border-white/10 shadow-sm w-16 flex justify-center space-x-1.5 max-w-[90%]">
                 <div className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse"></div>
                 <div className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" style={{animationDelay: "0.2s"}}></div>
                 <div className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" style={{animationDelay: "0.4s"}}></div>
             </div>
        )}
      </div>

      <div className="p-4 bg-black/60 backdrop-blur-3xl border-t border-white/10 flex-shrink-0 z-10 flex flex-col">
        {chatFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
                {chatFiles.map((file, i) => (
                    <div key={i} className="flex items-center bg-white/10 text-white/80 px-3 py-1.5 rounded-full text-[11px] border border-white/20">
                        <span className="truncate max-w-[120px] mr-2">{file.name}</span>
                        <button onClick={() => removeFile(i)} className="text-[#D97706] hover:text-white transition-colors">
                            <X size={12} />
                        </button>
                    </div>
                ))}
            </div>
        )}
        <div className="relative flex items-center">
          <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload} 
              className="hidden" 
              multiple 
              accept=".pdf,text/plain,image/jpeg,image/png"
          />
          <button 
             onClick={() => fileInputRef.current?.click()}
             className="absolute left-2 text-white/40 hover:text-[#D97706] transition-colors p-2"
          >
             <Paperclip size={18} />
          </button>
          
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Pergunte sobre seus livros..."
            className="w-full bg-white/10 text-white rounded-full py-3.5 pl-12 pr-14 text-[13px] border border-white/10 outline-none focus:border-[#D97706]/50 focus:bg-white/20 transition-all placeholder-white/30"
          />
          <button
            onClick={handleSend}
            disabled={isTyping || (!inputMsg.trim() && chatFiles.length === 0)}
            className="absolute right-2 top-1.5 bottom-1.5 w-10 bg-[#D97706] text-white rounded-full flex items-center justify-center hover:bg-[#b45309] hover:shadow-[0_0_15px_rgba(217,119,6,0.8)] transition-all font-bold disabled:opacity-30 disabled:hover:shadow-none"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
