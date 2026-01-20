
import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatRoom } from './components/ChatRoom';
import { DocumentManager } from './components/DocumentManager';
import { Document, Chunk, Message, RAGState } from './types';
import { createChunks, searchChunks } from './services/ragEngine';
import { askQuestion } from './services/geminiService';
import * as pdfjs from 'pdfjs-dist';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'docs'>('chat');
  const [ragState, setRagState] = useState<RAGState>({
    documents: [],
    chunks: [],
    isIndexing: false,
    isSearching: false,
  });
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your Financial Q&A Assistant. Upload documents (PDF, Text, Markdown) in the 'Knowledge Base' to get started.",
      timestamp: Date.now(),
    }
  ]);

  const extractTextFromPDF = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += `--- Page ${i} ---\n${pageText}\n\n`;
    }
    return fullText;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setRagState(prev => ({ ...prev, isIndexing: true }));
    try {
      const newDocs: Document[] = [];
      for (const file of Array.from(files)) {
        let text = file.type === 'application/pdf' ? await extractTextFromPDF(file) : await file.text();
        if (text.trim()) {
          newDocs.push({
            id: crypto.randomUUID(),
            name: file.name,
            content: text,
            type: file.type,
            timestamp: Date.now(),
          });
        }
      }
      const allNewChunks: Chunk[] = [];
      newDocs.forEach(doc => allNewChunks.push(...createChunks(doc)));
      setRagState(prev => ({
        ...prev,
        documents: [...prev.documents, ...newDocs],
        chunks: [...prev.chunks, ...allNewChunks],
        isIndexing: false,
      }));
    } catch (error) {
      console.error(error);
      setRagState(prev => ({ ...prev, isIndexing: false }));
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMessage: Message = { id: crypto.randomUUID(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMessage]);
    setRagState(prev => ({ ...prev, isSearching: true }));
    try {
      const relevantChunks = await searchChunks(text, ragState.chunks);
      const { answer, usedChunks } = await askQuestion(text, relevantChunks, messages);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: answer,
        citations: usedChunks,
        timestamp: Date.now(),
      }]);
    } catch (error) {
      console.error(error);
    } finally {
      setRagState(prev => ({ ...prev, isSearching: false }));
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} docCount={ragState.documents.length} />
      <main className="flex-1 flex flex-col relative h-full">
        <header className="h-14 border-b bg-white flex items-center px-6 justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-blue-600 font-bold text-xl">Financial Q&A</span>
          </div>
          <div className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-bold text-emerald-700">SYSTEM ONLINE</div>
        </header>
        <div className="flex-1 overflow-hidden">
          {activeTab === 'chat' ? (
            <ChatRoom messages={messages} onSendMessage={handleSendMessage} isSearching={ragState.isSearching} hasDocs={ragState.documents.length > 0} />
          ) : (
            <DocumentManager documents={ragState.documents} chunks={ragState.chunks} onUpload={handleFileUpload} isIndexing={ragState.isIndexing} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
