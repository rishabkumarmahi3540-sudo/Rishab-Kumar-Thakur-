import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Trash2, AlertCircle, BookOpen } from 'lucide-react';

export interface TeacherMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface AiTeacherDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: string;
  currentTrackTitle?: string;
  currentLessonTitle?: string;
  pendingPrompt?: string | null;
  onClearPendingPrompt?: () => void;
}

const STARTER_PROMPTS = [
  'Explain RAM vs Storage using a simple school example',
  'How does a Python for loop work?',
  'Explain Ohm’s Law (V = I × R) in easy English',
  'Give me 1 quick practice question to test myself',
];

function renderFormattedText(text: string): React.ReactNode {
  // Safe React-only formatter for inline code blocks and line breaks
  const segments = text.split(/(```[\s\S]*?```)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith('```') && seg.endsWith('```')) {
      const code = seg.replace(/^```[a-zA-Z]*\n?/, '').replace(/\n?```$/, '');
      return (
        <pre
          key={i}
          className="my-2 p-3 rounded-lg bg-[#0F172A] text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed"
        >
          <code>{code}</code>
        </pre>
      );
    }

    const lines = seg.split('\n');
    return (
      <div key={i} className="space-y-1.5">
        {lines.map((line, lineIdx) => {
          if (!line.trim()) return null;
          // Bold (**text**) and inline code (`code`) safe parsing
          const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
          return (
            <p key={lineIdx} className="leading-relaxed">
              {tokens.map((tok, tIdx) => {
                if (tok.startsWith('**') && tok.endsWith('**')) {
                  return (
                    <strong key={tIdx} className="font-semibold text-slate-900">
                      {tok.slice(2, -2)}
                    </strong>
                  );
                }
                if (tok.startsWith('`') && tok.endsWith('`')) {
                  return (
                    <code
                      key={tIdx}
                      className="px-1.5 py-0.5 rounded bg-slate-200/80 font-mono text-xs text-slate-900"
                    >
                      {tok.slice(1, -1)}
                    </code>
                  );
                }
                return <React.Fragment key={tIdx}>{tok}</React.Fragment>;
              })}
            </p>
          );
        })}
      </div>
    );
  });
}

export const AiTeacherDrawer: React.FC<AiTeacherDrawerProps> = ({
  isOpen,
  onClose,
  currentView,
  currentTrackTitle,
  currentLessonTitle,
  pendingPrompt,
  onClearPendingPrompt,
}) => {
  const [messages, setMessages] = useState<TeacherMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hi! I am your AI Teacher at The AI Genius. Ask me anything about coding, Python, computer hardware, or basic electronics—I will always explain in simple, easy English.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const sendMessage = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    const userMsg: TeacherMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const modelMsgId = `m_${Date.now() + 1}`;
    const updatedHistory = [...messages, userMsg];

    setMessages([...updatedHistory, { id: modelMsgId, role: 'model', text: '' }]);
    setInput('');
    setIsStreaming(true);

    try {
      const response = await fetch('/api/ai-teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({ role: m.role, text: m.text })),
          context: {
            currentView,
            trackTitle: currentTrackTitle,
            lessonTitle: currentLessonTitle,
          },
        }),
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          errData?.error || `AI Teacher request failed (${response.status}).`
        );
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Streaming response unavailable.');

      const decoder = new TextDecoder();
      let buffer = '';
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          const parsed = JSON.parse(jsonStr) as {
            text?: string;
            done?: boolean;
            error?: string;
          };

          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.text) {
            fullText += parsed.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === modelMsgId ? { ...m, text: fullText } : m
              )
            );
          }
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not reach the AI Teacher right now.';
      setErrorMsg(msg);
      setMessages((prev) =>
        prev.filter((m) => m.id !== modelMsgId || m.text.length > 0)
      );
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const promptToRun = pendingPrompt;
      onClearPendingPrompt?.();
      void sendMessage(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingPrompt]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
      role="dialog"
      aria-modal="true"
      aria-label="AI Teacher Assistant"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              AI Teacher Assistant
            </h2>
            <p className="text-xs text-slate-500">
              Simple English answers in real time
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: 'welcome-reset',
                    role: 'model',
                    text: 'Chat cleared! What coding, Python, hardware, or electronics topic would you like to explore next?',
                  },
                ])
              }
              title="Clear conversation"
              className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Close AI Teacher"
              className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Context strip */}
        {currentLessonTitle && (
          <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 text-xs text-slate-600">
            <BookOpen className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span className="truncate">
              Current topic: <strong className="text-slate-900">{currentLessonTitle}</strong>
            </span>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-4 py-3 text-sm ${
                  msg.role === 'user'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                ) : msg.text ? (
                  renderFormattedText(msg.text)
                ) : (
                  <p className="text-xs text-slate-500">Thinking simply...</p>
                )}
              </div>
            </div>
          ))}

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {messages.length <= 2 && !isStreaming && (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-medium text-slate-500">
                Quick beginner questions:
              </p>
              <div className="flex flex-col gap-1.5">
                {STARTER_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="text-left px-3 py-2 text-xs text-slate-700 bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50/50 rounded-lg transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question in simple English..."
            maxLength={500}
            disabled={isStreaming}
            className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-sky-500 focus:bg-white transition-colors"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            aria-label="Send question"
            className="inline-flex items-center justify-center px-3.5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-40 rounded-lg transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
