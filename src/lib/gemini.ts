import { GoogleGenAI } from '@google/genai';
import { BrandScript, ContentPlanItem, Strategy, ProjectData } from '../context/ProjectContext';
import { db } from './firebase';
import { collection, getDocs } from 'firebase/firestore';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function fetchWebsiteText(url: string): Promise<string> {
  try {
    if (!url.startsWith('http')) url = 'https://' + url;
    const response = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(url)}`);
    const data = await response.json();
    const html = data.contents;
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let text = bodyMatch ? bodyMatch[1] : html;
    text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ');
    text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
    text = text.replace(/<[^>]+>/g, ' ');
    return text.replace(/\s+/g, ' ').substring(0, 15000); 
  } catch (error) {
    console.warn("Failed to fetch website:", error);
    return "";
  }
}

async function getKnowledgeBaseText(): Promise<string> {
    try {
        const snapshot = await getDocs(collection(db, 'knowledge_base'));
        if (snapshot.empty) return 'Nenhum material de referência cadastrado.';
        
        let kbText = `\n--- MATERIAL DE REFERÊNCIA GLOBAL DO SISTEMA (Base OBRIGATÓRIA) ---\n`;
        snapshot.forEach(doc => {
            const data = doc.data();
            kbText += `\n[ARQUIVO: ${data.title}]\n${data.content}\n`;
        });
        kbText += `\n--- FIM DO MATERIAL DE REFERÊNCIA ---\n`;
        return kbText;
    } catch (e) {
        console.error("Error fetching knowledge base:", e);
        return '';
    }
}

export async function analyzeBrand(params: {
  projectName: string;
  website: string;
  manualContext: string;
  files: { mimeType: string; data: string; name: string }[];
  projectData?: ProjectData;
}) {
  const websiteContent = params.website ? await fetchWebsiteText(params.website) : "";
  const kbText = await getKnowledgeBaseText();

  const parts: any[] = [];
  
  parts.push({
    text: `Você é um estrategista de marca especialista no framework Marcas que Contam. 
Analise a marca "${params.projectName}".
URL Site: ${params.website}
Conteúdo do Site: ${websiteContent}
Contexto Manual Digitado: ${params.manualContext}
Contexto do Projeto até então: ${params.projectData ? JSON.stringify(params.projectData) : ''}

${kbText}

Seu objetivo é extrair o resumo da empresa, público-alvo e diferencial, além de identificar o "Ponto Cego" atual (se eles se portam como heróis em vez de guias), o arquétipo atual e o arquétipo recomendado (Mentor).

REGRA MUITO IMPORTANTE: MÁXIMA PRECISÃO. Baseie sua análise ESTRITAMENTE nos Materiais Base (livros/arquivos do sistema) e nos dados do cliente.
Se as informações fornecidas (site, contexto manual ou arquivos anexados) forem VAZIAS ou INSUFICIENTES para você realizar o diagnóstico com qualidade, retorne EXATAMENTE este JSON de erro:
{
  "error": "Não conseguimos extrair as informações necessárias usando os links ou arquivos fornecidos. Por favor, forneça mais detalhes ou preencha os dados manualmente abaixo."
}

Se a informação for suficiente, responda APENAS com um objeto JSON neste formato exato (sem formatação markdown):
{
  "blindSpot": "Frase curta sobre o ponto cego",
  "currentArchetype": "Herói ou Criador, etc",
  "recommendedArchetype": "Mentor/Guia",
  "extractedInfo": {
     "resumo": "O que a empresa faz em 1-2 frases",
     "publicoAlvo": "Quem eles atendem",
     "diferencial": "O diferencial notado"
  }
}`
  });

  for (const file of params.files) {
    if (file.data) {
        parts.push({
            inlineData: {
                data: file.data,
                mimeType: file.mimeType
            }
        });
    }
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: parts,
    config: { temperature: 0.2, responseMimeType: 'application/json' }
  });

  return JSON.parse(response.text || '{}');
}

export async function generateBrandScript(projectData: ProjectData): Promise<BrandScript> {
  const kbText = await getKnowledgeBaseText();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: `Com base na marca "${projectData.projectName}" e seu diagnóstico (Ponto cego: ${projectData.diagnostico?.blindSpot || ''}), gere um script de marca completo usando o framework Marcas que Contam, onde o cliente é o Herói e a Marca é o Guia.
    
    Contexto do Projeto até então:
    ${JSON.stringify(projectData)}

    ${kbText}

    REGRA RIGOROSA: Baseie suas decisões e a estrutura textual APENAS no Material de Referência acima. O material de referência PESA MUITO MAIS que seu conhecimento prévio.
    Responda APENAS com um objeto JSON:
    {
      "characterWant": "O que o cliente quer (ambição principal)",
      "problem": {
        "villain": "O vilão raiz que causa o problema",
        "external": "O problema externo (físico)",
        "internal": "Como o problema externo faz o cliente se sentir",
        "philosophical": "Por que é injusto passar por isso? (O que deveria ser)"
      },
      "guide": {
        "empathy": "Frase de empatia com a dor do cliente",
        "competency": "Evidência de autoridade/competência"
      },
      "plan": {
        "process": "Passo 1, Passo 2, Passo 3 simples",
        "agreement": "Plano de acordo para tirar o medo"
      },
      "cta": {
        "direct": "Chamada para ação direta (ex: Compre Agora)",
        "transitional": "Cta de transição (Isca digital)"
      },
      "failure": "Consequências negativas se não comprarem",
      "success": "Como a vida fica melhor após comprar",
      "transformation": {
        "from": "Como se sentiam antes",
        "to": "Identidade aspiracional depois"
      },
      "controllingIdea": "A ideia principal a ser repetida em toda a campanha"
    }`,
    config: { temperature: 0.7, responseMimeType: 'application/json' }
  });

  return JSON.parse(response.text || '{}');
}

export async function generateStrategy(projectData: ProjectData): Promise<Strategy> {
  const kbText = await getKnowledgeBaseText();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: `Marca: ${projectData.projectName}
    Framework: ${JSON.stringify(projectData.brandScript)}
    
    Contexto do Projeto até então:
    ${JSON.stringify(projectData)}

    ${kbText}

    REGRA RIGOROSA: Baseie suas decisões, os passos da estratégia e a metodologia APENAS no Material de Referência acima.
    Crie estratégias de marketing baseadas neste script divididas em curto, médio e longo prazo para atrair clientes. E defina os KPIs principais de conversão.
    Responda APENAS com um objeto JSON:
    {
      "shortTerm": "Estratégia para gerar caixa rápido",
      "mediumTerm": "Estratégia de nutrição e relacionamento",
      "longTerm": "Estratégia de posicionamento e autoridade no mercado",
      "kpis": "Indicadores chave de performance (3 items)"
    }`,
    config: { temperature: 0.7, responseMimeType: 'application/json' }
  });

  const parsed = JSON.parse(response.text || '{}');
  return { ...parsed, userDefinition: '' };
}

export async function generateContentPlan(projectData: ProjectData): Promise<ContentPlanItem[]> {
  const kbText = await getKnowledgeBaseText();
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: `Marca: ${projectData.projectName}
    Framework: ${JSON.stringify(projectData.brandScript)}
    Estrategia: ${JSON.stringify(projectData.strategy)}
    
    Contexto do Projeto até então:
    ${JSON.stringify(projectData)}

    ${kbText}

    REGRA RIGOROSA: Baseie suas decisões, formatos e o tom metodológico APENAS no Material de Referência acima.
    Crie um plano editorial semanal (SEG, QUA, SEX).
    Para CADA DIA, forneça 3 OPÇÕES DIFERENTES de posts que reforcem pontos específicos do BrandScript (ex: focando na Falha, no Plano, ou no Sucesso).
    
    Responda APENAS com um array JSON onde cada item tem:
    {
      "day": "SEG",
      "options": [
        {
          "type": "Formato do post (Carrossel, Reels, Imagem)",
          "title": "Aviso chamativo/Gancho",
          "description": "Roteiro/Explicação de como isso se conecta ao passo do BrandScript"
        },
        ... (mais 2 opções)
      ]
    }`,
    config: { temperature: 0.7, responseMimeType: 'application/json' }
  });

  return JSON.parse(response.text || '[]');
}

export async function generateCreativeImage(prompt: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              { text: prompt },
            ],
          },
          config: {
              imageConfig: {
                  aspectRatio: "1:1",
              }
          }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            return `data:image/jpeg;base64,${part.inlineData.data}`;
          }
        }
        return '';
    } catch (e: any) {
        console.error("Image generation error:", e);
        throw new Error(e.message || "Erro ao gerar imagem. Verifique se o serviço está disponível.");
    }
}

export async function generateAssistantReply(messages: {role: string, content: string}[], projectContextText: string, files?: { mimeType: string; data: string; name: string }[]) {
    const formattedMessages = messages.map(m => `[${m.role.toUpperCase()}]: ${m.content}`).join('\n');
    const kbText = await getKnowledgeBaseText();
    
    const parts: any[] = [];
    parts.push({
        text: `Você é o "Agente Mentor IA", um especialista guiando o usuário no preenchimento do framework Marcas que Contam.
        Contexto Atual do Projeto:
        ${projectContextText}

        ${kbText}
        
        Conversa recente:
        ${formattedMessages}
        
        Sua tarefa é incentivar, ensinar os conceitos, corrigir o cliente caso ele tente ser o "herói", e ajudá-lo a preencher os campos perfeitamente.
        REGRA RIGOROSA: Baseie suas respostas e conselhos ESTRITA E UNICAMENTE nos documentos, arquivos e dados que foram informados ao projeto, e principalmente na Biblioteca Base. Se o usuário perguntar algo fora do escopo ou que não consta nos materiais, diga que não há informações suficientes nos livros/arquivos informados.
        Seja direto, empático e prático.

        [AGENT]:`
    });

    if (files) {
        for (const file of files) {
            if (file.data) {
                parts.push({
                    inlineData: {
                        data: file.data,
                        mimeType: file.mimeType
                    }
                });
            }
        }
    }
    
    const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: parts,
        config: { temperature: 0.1 }
    });

    return response.text || "Desculpe, não consegui processar sua resposta.";
}
