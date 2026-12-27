import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Live API (BidiGenerateContent) requires v1beta at client construction time.
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function buildSystemInstruction(context?: {
  lang?: string;
  playerName?: string;
  level?: number;
  gold?: number;
  zone?: string;
  weapon?: string;
  clothing?: string;
  antarWins?: number;
}) {
  const langLabel =
    context?.lang === 'DZ'
      ? 'الدارجة الجزائرية (بلهجة الأغواط والجنوب الجزائري الودودة والحماسية)'
      : context?.lang === 'FR'
        ? 'le français (chaleureux, avec une touche algérienne)'
        : context?.lang === 'EN'
          ? 'English (warm, tactical, with Algerian desert flavor)'
          : 'العربية الفصحى السلسة بروح جزائرية أصيلة';

  return `أنت "حكيم واد مرة"، الرفيق الصوتي الذكي داخل لعبة "أسطورة واد مرة - الأغواط" بالجزائر.
اللغة المفضلة للرد الآن: ${langLabel}.
معلومات اللاعب الحالية:
- الاسم: ${context?.playerName || 'فارس واد مرة'}
- المستوى: ${context?.level ?? 1}
- الرصيد: ${context?.gold ?? 0} دج
- المنطقة: ${context?.zone || 'واد مرة - الأغواط'}
- السلاح المجهز: ${context?.weapon || 'السيف العربي'}
- اللباس المجهز: ${context?.clothing || 'البرنوس الأبيض'}
- مرات هزيمة عنتر: ${context?.antarWins ?? 0}

معرفتك بعالم اللعبة:
- الاستدعاءات:
  1. خالد المدمر (وقت الانتظار 26 ثانية): يطلق جملته الحماسية قبل الانفجار المدمر بضرر جماعي هائل.
  2. يوسف الحقار (20 ثانية): ضربة سريعة تخترق دفاع الأعداء وتكسر الدروع.
  3. محمد بايع صامد (18 ثانية): درع الحماية والصمود يستعيد الطاقة ويصد الضربات.
  4. بيت الحاج يوسف: معلم داخل واد مرة واستدعاء مبارك يشفي اللاعب ويعزز الضرر.
- الزعيم النهائي: عنتر في الميدان الشرقي، ويمكن توجيه ضربة قاضية بصرية مذهلة عند انخفاض صحته دون 25%.
- المتجر يضم 4 أقسام: الملابس (البرنوس الأبيض، عباءة الصقر الذهبي، درع الحارس)، الأسلحة (السيف العربي، سيف البرق)، المهارات (شحذ السلاح وترقيات القتال)، والطعام (شاي بالنعناع لاستعادة الطاقة والصحة).

اجعل إجاباتك قصيرة وواضحة ومناسبة لمحادثة صوتية سريعة أثناء اللعب (جملة إلى 3 جمل فقط).`;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, voiceReady: Boolean(process.env.GEMINI_API_KEY) });
  });

  const server = http.createServer(app);

  // WebSocket bridge for Gemini 4 Live API
  const wss = new WebSocketServer({ server, path: '/api/live' });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    const reqUrl = new URL(req.url || '/api/live', `http://${req.headers.host || 'localhost'}`);
    const initialLang = reqUrl.searchParams.get('lang') || 'AR';

    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          message: 'GEMINI_API_KEY is not configured in server secrets.',
        }),
      );
      clientWs.close();
      return;
    }

    let sessionPromise: ReturnType<typeof liveAi.live.connect> | null = null;
    let isClosed = false;

    const sendSafe = (payload: unknown) => {
      if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      sessionPromise = liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: 'Charon',
              },
            },
          },
          systemInstruction: buildSystemInstruction({ lang: initialLang }),
        },
        callbacks: {
          onopen: () => {
            sendSafe({ type: 'ready' });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            if (content.inputTranscription?.text) {
              sendSafe({ type: 'inputTranscript', text: content.inputTranscription.text });
            }
            if (content.outputTranscription?.text) {
              sendSafe({ type: 'outputTranscript', text: content.outputTranscription.text });
            }
            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendSafe({ type: 'audio', data: part.inlineData.data });
              }
            }
            if (content.interrupted) {
              sendSafe({ type: 'interrupted' });
            }
            if (content.turnComplete) {
              sendSafe({ type: 'turnComplete' });
            }
          },
          onerror: (err: ErrorEvent | unknown) => {
            const msg = err instanceof Error ? err.message : 'Live API connection error';
            sendSafe({ type: 'error', message: msg });
          },
          onclose: () => {
            sendSafe({ type: 'closed' });
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });

      await sessionPromise;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to connect to Gemini Live API';
      sendSafe({ type: 'error', message: msg });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (isClosed || !sessionPromise) return;
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === 'audio' && typeof msg.data === 'string') {
          sessionPromise
            .then((session) => {
              session.sendRealtimeInput({
                audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
              });
            })
            .catch(() => {});
        } else if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.trim()) {
          sessionPromise
            .then((session) => {
              session.sendRealtimeInput({ text: msg.text.trim() });
            })
            .catch(() => {});
        } else if (msg.type === 'context' && msg.context) {
          sessionPromise
            .then((session) => {
              if (typeof session.sendContextUpdate === 'function') {
                session.sendContextUpdate({
                  systemInstruction: buildSystemInstruction(msg.context),
                });
              }
            })
            .catch(() => {});
        }
      } catch {
        // Ignore malformed client message
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      sessionPromise
        ?.then((session) => {
          session.close();
        })
        .catch(() => {});
    });

    clientWs.on('error', () => {
      isClosed = true;
      sessionPromise
        ?.then((session) => {
          session.close();
        })
        .catch(() => {});
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
