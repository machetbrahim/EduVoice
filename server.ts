import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit for base64 image uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// WAV Header Helper to pack 24000Hz raw 16-bit PCM Mono audio
function addWavHeader(pcmBuffer: Buffer, sampleRate: number = 24000): Buffer {
  const numChannels = 1; // Mono
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8; // 48000 bytes/sec
  const blockAlign = (numChannels * bitsPerSample) / 8; // 2 bytes
  const dataSize = pcmBuffer.length;
  const chunkSize = 36 + dataSize;

  const header = Buffer.alloc(44);

  // RIFF identifier
  header.write("RIFF", 0);
  // File length minus RIFF header size
  header.writeUInt32LE(chunkSize, 4);
  // RIFF type
  header.write("WAVE", 8);
  // Format chunk identifier
  header.write("fmt ", 12);
  // Format chunk length
  header.writeUInt32LE(16, 16);
  // Sample format (raw PCM is 1)
  header.writeUInt16LE(1, 20);
  // Channel count
  header.writeUInt16LE(numChannels, 22);
  // Sample rate
  header.writeUInt32LE(sampleRate, 24);
  // Byte rate
  header.writeUInt32LE(byteRate, 28);
  // Block align
  header.writeUInt16LE(blockAlign, 32);
  // Bits per sample
  header.writeUInt16LE(bitsPerSample, 34);
  // Data chunk identifier
  header.write("data", 36);
  // Data chunk length
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

// Clean text for TTS to prevent reading out inline commands, asterisks, brackets, or notes
function cleanTextForTts(text: string): string {
  return text
    // Remove bracketed instructions like [توقف] or [ملاحظة الإلقاء]
    .replace(/\[[^\]]*\]/g, "")
    // Remove parentheses instructions like (توقف)
    .replace(/\([^)]*\)/g, "")
    // Remove asterisks or hash characters from markdown formatting
    .replace(/[\*#_\-]/g, "")
    // Normalize extra whitespace
    .replace(/\s+/g, " ")
    .trim();
}

// Endpoint: Analyze Lesson Image
app.post("/api/analyze-lesson", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Image base64 data is required." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "مفتاح API الخاص بـ Gemini غير مهيأ. يرجى إضافته عبر لوحة الإعدادات (Settings > Secrets) في AI Studio."
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Extract raw base64 and mime type from data URL
    const match = image.match(/^data:([^;]+);base64,(.+)$/);
    const mimeType = match ? match[1] : "image/jpeg";
    const base64Data = match ? match[2] : image;

    const imagePart = {
      inlineData: {
        mimeType,
        data: base64Data,
      },
    };

    const promptText = `دورك: أنت خبير تعليمي ومحلل نصوص متقدم.
مهمتك الأساسية: تجاهل تماماً التصميم الشكلي أو الخلفية أو الألوان الخاصة بالصورة، وركّز بنسبة 100% على استخراج النص المكتوب وفهم الدرس تحليلياً.

المخرجات المطلوبة ككائن JSON يحتوي على الحقول التالية:
1. lessonTitle: عنوان الدرس المستخرج أو المقترح بناءً على المحتوى (بالعربية).
2. summary: ملخص مكثف للدرس في جملة أو جملتين (بالعربية).
3. extractedText: تفريغ كامل ومنظم للنص المكتوب والمعادلات العلمية أو الرياضية الواردة بالصورة بدقة ومثالية تامة.
4. scriptText: سكربت (Script) صوتي تعليمي متكامل غني بالمعلومات، يستغرق قرائته مدة 60 ثانية أو أكثر (حوالي 130 إلى 160 كلمة باللغة العربية الفصحى). يجب أن يغطي فكرة شاملة وعميقة حول الموضوع ويحلل محتوى الدرس بأسلوب مبسط ومحترف وجذاب، ومناسب لإلقائه بصوت رجل (نبرة واثقة، تعليمية ورزينة).
5. deliveryNotes: [ملاحظات الإلقاء] توجيهات حول أين يجب التوقف، أو التركيز، أو تغيير نبرة الصوت لإبراز الفكرة الشاملة والتفاعل مع المستمعين.

تأكد من كتابة كل المخرجات باللغة العربية الفصحى الجميلة والواضحة.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, { text: promptText }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            lessonTitle: { type: Type.STRING },
            summary: { type: Type.STRING },
            extractedText: { type: Type.STRING },
            scriptText: { type: Type.STRING },
            deliveryNotes: { type: Type.STRING },
          },
          required: ["lessonTitle", "summary", "extractedText", "scriptText", "deliveryNotes"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("لم يتم إرجاع أي استجابة من نموذج الذكاء الاصطناعي.");
    }

    const parsedResult = JSON.parse(resultText);
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Lesson Analysis Error:", error);
    res.status(500).json({ error: error.message || "حدث خطأ أثناء تحليل الدرس وصورة اللوحة." });
  }
});

// Endpoint: Generate Audio (TTS Synthesis)
app.post("/api/generate-audio", async (req, res) => {
  try {
    const { text, voiceName = "Charon" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required for audio synthesis." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "مفتاح API الخاص بـ Gemini غير مهيأ. يرجى إضافته عبر لوحة الإعدادات (Settings > Secrets) في AI Studio."
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Clean text of instructions, markdown symbols, bracketed hints
    const cleanText = cleanTextForTts(text);

    // Call gemini-3.1-flash-tts-preview
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: cleanText }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            // 'Charon' is a deep, confident, steady male voice perfect for lessons
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: "لم يتمكن النموذج من توليد الملف الصوتي." });
    }

    const pcmBuffer = Buffer.from(base64Audio, "base64");
    const wavBuffer = addWavHeader(pcmBuffer, 24000);

    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Content-Disposition", "attachment; filename=educational_script.wav");
    res.send(wavBuffer);
  } catch (error: any) {
    console.error("TTS Synthesis Error:", error);
    res.status(500).json({ error: error.message || "حدث خطأ أثناء توليد الملف الصوتي." });
  }
});

// Start Express Server & Setup Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
