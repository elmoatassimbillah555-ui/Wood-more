import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Volume2, X } from 'lucide-react';
import { SHOP_ITEMS, UI_TEXT, ZONES } from '../game/data';
import type { LangCode, PlayerSave } from '../game/types';

interface VoiceCompanionModalProps {
  save: PlayerSave;
  lang: LangCode;
  onClose: () => void;
}

type VoiceStatus = 'idle' | 'connecting' | 'live' | 'error';

interface TranscriptLine {
  role: 'user' | 'guide';
  text: string;
}

function float32ToBase64Pcm16(input: Float32Array): string {
  const buf = new ArrayBuffer(input.length * 2);
  const view = new DataView(buf);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length / 2;
  const out = new Float32Array(len);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  for (let i = 0; i < len; i++) {
    out[i] = view.getInt16(i * 2, true) / 0x8000;
  }
  return out;
}

export function VoiceCompanionModal({ save, lang, onClose }: VoiceCompanionModalProps) {
  const t = UI_TEXT[lang];
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [textInput, setTextInput] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const stopSession = () => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }
    setStatus('idle');
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  const appendTranscript = (role: 'user' | 'guide', chunk: string) => {
    if (!chunk) return;
    setLines((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role) {
        return [...prev.slice(0, -1), { role, text: last.text + chunk }];
      }
      return [...prev.slice(-10), { role, text: chunk }];
    });
  };

  const playChunk = (base64: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const floats = base64Pcm16ToFloat32(base64);
    const buffer = ctx.createBuffer(1, floats.length, 24000);
    buffer.getChannelData(0).set(floats);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    const startAt = Math.max(ctx.currentTime + 0.02, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;
    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  };

  const startSession = async () => {
    setErrorMsg('');
    setStatus('connecting');
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live?lang=${encodeURIComponent(lang)}`);
      wsRef.current = ws;

      const outputCtx = new AudioContext({ sampleRate: 24000 });
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'ready') {
            setStatus('live');
            const zone = ZONES.find((z) => z.id === save.zoneId)?.name[lang] ?? t.zoneLabel;
            const weapon = SHOP_ITEMS.find((i) => i.id === save.equippedWeapon)?.name[lang] ?? '';
            const clothing = SHOP_ITEMS.find((i) => i.id === save.equippedClothing)?.name[lang] ?? '';
            ws.send(
              JSON.stringify({
                type: 'context',
                context: {
                  lang,
                  playerName: save.playerName,
                  level: save.level,
                  gold: save.gold,
                  zone,
                  weapon,
                  clothing,
                  antarWins: save.antarWins,
                },
              }),
            );
          } else if (msg.type === 'audio' && msg.data) {
            playChunk(msg.data);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendTranscript('user', msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendTranscript('guide', msg.text);
          } else if (msg.type === 'interrupted') {
            activeSourcesRef.current.forEach((src) => {
              try {
                src.stop();
              } catch {
                // Ignore
              }
            });
            activeSourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          } else if (msg.type === 'error') {
            setErrorMsg(msg.message || t.voiceError);
            setStatus('error');
          }
        } catch {
          // Ignore malformed packet
        }
      };

      ws.onerror = () => {
        setErrorMsg(t.voiceError);
        setStatus('error');
      };

      ws.onclose = () => {
        setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
      };

      // Request microphone stream (non-blocking fallback if denied allows text chat)
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const inputCtx = new AudioContext({ sampleRate: 16000 });
        inputCtxRef.current = inputCtx;
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            const base64 = float32ToBase64Pcm16(e.inputBuffer.getChannelData(0));
            ws.send(JSON.stringify({ type: 'audio', data: base64 }));
          }
        };
        source.connect(processor);
        processor.connect(inputCtx.destination);
      } catch {
        setErrorMsg(
          lang === 'FR'
            ? 'Microphone refusé — vous pouvez utiliser la saisie texte.'
            : lang === 'EN'
              ? 'Microphone unavailable — you can still send text messages.'
              : 'الميكروفون غير متاح — يمكنك إرسال رسالة نصية مباشرة.',
        );
      }
    } catch {
      setErrorMsg(t.voiceError);
      setStatus('error');
    }
  };

  const handleSendText = () => {
    const trimmed = textInput.trim();
    if (!trimmed) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'text', text: trimmed }));
      appendTranscript('user', `${trimmed} `);
      setTextInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 safe-x">
      <div className="glass-panel-gold neon-teal-ring rounded-2xl w-full max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden animate-modal-enter">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-amber-200 truncate">{t.voiceTitle}</h2>
            <p className="text-xs text-slate-300 truncate">{t.voiceSubtitle}</p>
          </div>
          <button
            onClick={() => {
              stopSession();
              onClose();
            }}
            aria-label={t.close}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/12 flex items-center justify-center text-slate-200 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3 min-h-[140px]">
          {lines.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-6 gap-2">
              <Volume2 className="w-8 h-8 text-teal-400" />
              <p className="text-sm text-slate-200">{t.voicePromptHint}</p>
              <p className="text-xs text-slate-400">
                {status === 'live'
                  ? t.voiceListening
                  : status === 'connecting'
                    ? t.voiceConnecting
                    : status === 'error'
                      ? t.voiceError
                      : t.voiceIdle}
              </p>
            </div>
          ) : (
            lines.map((line, i) => (
              <div
                key={i}
                className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed max-w-[88%] ${
                  line.role === 'user'
                    ? 'bg-amber-500/15 border border-amber-400/25 text-amber-50 ms-auto'
                    : 'bg-teal-500/12 border border-teal-400/25 text-slate-100 me-auto'
                }`}
              >
                <div className="text-[11px] font-semibold opacity-75 mb-0.5">
                  {line.role === 'user' ? save.playerName : t.voiceGuide}
                </div>
                <div>{line.text}</div>
              </div>
            ))
          )}
          {errorMsg && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs px-3.5 py-2.5">
              {errorMsg}
            </div>
          )}
        </div>

        <div className="px-4 py-3 border-t border-white/10 bg-slate-950/50 flex flex-wrap items-center gap-2.5">
          {status === 'live' || status === 'connecting' ? (
            <button
              onClick={stopSession}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <MicOff className="w-4 h-4" />
              <span>{t.voiceStop}</span>
            </button>
          ) : (
            <button
              onClick={startSession}
              className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>{t.voiceStart}</span>
            </button>
          )}

          <div className="flex-1 flex items-center gap-2 min-w-[180px]">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSendText();
              }}
              disabled={status !== 'live'}
              placeholder={t.sendTextPlaceholder}
              className="flex-1 min-w-0 bg-white/5 border border-white/12 rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-teal-400 disabled:opacity-50"
            />
            <button
              onClick={handleSendText}
              disabled={status !== 'live' || !textInput.trim()}
              className="px-3.5 py-2 rounded-xl bg-amber-500/90 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-sm font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t.sendBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
