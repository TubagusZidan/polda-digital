import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ExternalLink,
  FileArchive,
  FileText,
  Film,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  generateChatbotReply,
  isGeminiConfigured,
  QUICK_PROMPTS,
  type ChatMessage,
} from '../services/chatbotService';
import type { ArchiveItem, AuditLog, OfficerProfile } from '../types/archive';
import { formatDateID } from '../utils/format';
import { BinopsEmblem } from './BinopsEmblem';
import { ClassificationBadge } from './ClassificationBadge';

interface ArchiveChatbotProps {
  archives: ArchiveItem[];
  auditLogs: AuditLog[];
  officer: OfficerProfile;
  onPreviewArchive: (item: ArchiveItem) => void;
}

/**
 * Render aman untuk teks bold (**..**), italic (*..*), dan inline code (`..`)
 * tanpa menggunakan dangerouslySetInnerHTML.
 */
function renderFormattedInline(line: string, keyPrefix: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={key}
          className="font-mono text-[11px] bg-slate-200/80 text-[#0A1628] px-1.5 py-0.5 rounded"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function renderMessageText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, i) => (
    <React.Fragment key={`ln-${i}`}>
      {renderFormattedInline(line, `ln-${i}`)}
      {i < lines.length - 1 && <br />}
    </React.Fragment>
  ));
}

export const ArchiveChatbot: React.FC<ArchiveChatbotProps> = ({
  archives,
  auditLogs,
  officer,
  onPreviewArchive,
}) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      timestamp: new Date().toISOString(),
      source: isGeminiConfigured ? 'gemini' : 'local',
      text:
        `Siap bertugas, **${officer.rank} ${officer.name}**!\n` +
        `Saya **Asisten AI Arsip BINOPS** Ditreskrimum Polda Banten.\n\n` +
        `Saya dapat membantu menjelaskan **kegunaan website**, jenis laporan dan arsip, cara mengunggah, mencari, mengelola, serta menjaga keamanan arsip. Saya juga dapat membantu mencari metadata arsip yang memang tersedia dan dapat diakses oleh akun Anda.\n\n` +
        `Contoh: **Apa kegunaan website ini?**, **Laporan apa saja yang bisa disimpan?**, **Bagaimana cara mencari arsip lama?**, atau **Tampilkan ringkasan arsip**.`,
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, messages.length, thinking]);

  const handleSend = async (customText?: string) => {
    const query = (customText ?? input).trim();
    if (!query || thinking) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setThinking(true);

    const reply = await generateChatbotReply({
      query,
      archives,
      auditLogs,
      officer,
    });
    setMessages((prev) => [...prev, reply]);
    setThinking(false);
  };

  const handleClear = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        source: isGeminiConfigured ? 'gemini' : 'local',
        text:
          `Percakapan direset. Saat ini terdapat **${archives.length} arsip** siap dicari. Silakan ketik pertanyaan Anda!`,
      },
    ]);
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 rounded-full bg-[#0A1628] hover:bg-[#142847] text-white pl-3 pr-4 py-2.5 shadow-xl shadow-slate-900/30 border-2 border-[#C59B27]/80 transition-all hover:scale-[1.03] cursor-pointer"
          aria-label="Buka Asisten AI Arsip BINOPS"
        >
          <span className="relative flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#C59B27] to-[#D9B441] text-[#07111F] shadow-inner">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0A1628]" />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-xs font-extrabold tracking-tight text-white">
              Asisten AI Arsip
            </span>
            <span className="block text-[10px] font-medium text-[#E8CF78]">
              Tanya LP, Surat &amp; Data
            </span>
          </span>
        </button>
      )}

      {/* Chatbot Panel */}
      {open && (
        <section
          className={`fixed z-50 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-slate-950/30 overflow-hidden animate-fade-in-up ${
            expanded
              ? 'inset-4 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[560px] sm:h-[82vh]'
              : 'bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] h-[560px] max-h-[82vh]'
          }`}
          aria-label="Chatbot Asisten AI Arsip BINOPS"
        >
          {/* Header */}
          <header className="bg-gradient-to-r from-[#0A1628] via-[#102442] to-[#17335D] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0 border-b border-[#C59B27]/40">
            <div className="flex items-center gap-2.5 min-w-0">
              <BinopsEmblem className="w-9 h-9 rounded-xl" padded />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold tracking-tight truncate">
                    Asisten AI BINOPS
                  </h3>
                  <Sparkles className="w-3.5 h-3.5 text-[#E8CF78] shrink-0" />
                </div>
                <p className="text-[10px] text-slate-300 flex items-center gap-1 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  {isGeminiConfigured
                    ? 'Gemini AI Aktif'
                    : 'Mode Lokal Aman (Data Internal)'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                title="Bersihkan percakapan"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                title={expanded ? 'Kecilkan jendela' : 'Perbesar jendela'}
                className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Tutup chatbot"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F4F6FA]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isUser
                        ? 'bg-[#0A1628] text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    {renderMessageText(msg.text)}
                  </div>

                  {/* Actionable Matched Archive Cards */}
                  {!isUser && msg.matchedArchives && msg.matchedArchives.length > 0 && (
                    <div className="mt-2 w-full max-w-[94%] space-y-1.5">
                      {msg.matchedArchives.map((item) => {
                        const Icon =
                          item.mediaType === 'video'
                            ? Film
                            : item.mediaType === 'foto'
                              ? ImageIcon
                              : item.mediaType === 'dokumen'
                                ? FileText
                                : FileArchive;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onPreviewArchive(item);
                            }}
                            className="w-full text-left rounded-xl border border-slate-200 hover:border-[#C59B27] bg-white hover:bg-amber-50/40 px-3 py-2 flex items-center gap-2.5 transition shadow-xs cursor-pointer group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-[#0A1628] text-[#D9B441] flex items-center justify-center shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-[10px] font-bold text-slate-500 truncate">
                                  {item.archiveNumber}
                                </span>
                                <ClassificationBadge level={item.classification} />
                              </div>
                              <p className="text-[11px] font-bold text-slate-900 truncate mt-0.5">
                                {item.title}
                              </p>
                              <p className="text-[10px] text-slate-500 truncate">
                                {formatDateID(item.documentDate)}
                                {item.subdit ? ` • ${item.subdit}` : ''}
                                {item.unit ? ` (${item.unit})` : ''}
                              </p>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#A67C14] shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {thinking && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2 shadow-xs">
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C59B27] animate-bounce" />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#C59B27] animate-bounce"
                      style={{ animationDelay: '0.12s' }}
                    />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#C59B27] animate-bounce"
                      style={{ animationDelay: '0.24s' }}
                    />
                  </span>
                  Memeriksa database arsip...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto shrink-0">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                disabled={thinking}
                className="whitespace-nowrap rounded-full border border-slate-200 hover:border-[#C59B27] hover:bg-amber-50/70 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-700 transition cursor-pointer shrink-0 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya fungsi website, laporan, arsip, atau kendala..."
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              className="inline-flex items-center justify-center rounded-xl bg-[#0A1628] hover:bg-[#142847] text-[#D9B441] p-2.5 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              aria-label="Kirim pesan"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Subtle privacy badge */}
          <div className="px-3.5 py-1.5 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-500 flex items-center justify-center gap-1 shrink-0">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            {isGeminiConfigured
              ? 'Gemini AI aktif • metadata arsip dikirim ke layanan Gemini'
              : 'Mode lokal • data arsip diproses di browser'}
          </div>
        </section>
      )}
    </>
  );
};
