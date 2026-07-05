import { useState, useRef, useEffect } from "react";
import { Play, Pause, Download, Volume2, Sparkles, AlertCircle, Headphones, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { VOICE_OPTIONS, VoiceName } from "../types";

interface VoiceSynthesizerProps {
  scriptText: string;
}

export default function VoiceSynthesizer({ scriptText }: VoiceSynthesizerProps) {
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>("Charon");
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Clean up Object URL when component unmounts
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // Handle TTS Generation request
  const handleGenerateSpeech = async () => {
    if (!scriptText) return;

    setIsGenerating(true);
    setError(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setIsPlaying(false);

    try {
      const response = await fetch("/api/generate-audio", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: scriptText,
          voiceName: selectedVoice,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "فشل توليد الملف الصوتي من الخادم.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "حدث خطأ غير متوقع أثناء توليد الصوت.");
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch((e) => {
          console.error("Audio Playback Error:", e);
          setError("تعذر تشغيل الصوت. يرجى المحاولة مرة أخرى.");
        });
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div className="w-full bg-slate-900 text-white rounded-3xl p-6 shadow-2xl mb-8 border border-slate-800" id="audio-synthesizer-section">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-4">
        <Headphones className="w-6 h-6 text-indigo-400" />
        <h3 className="text-lg font-bold">توليد وإلقاء السكربت الصوتي (TTS)</h3>
      </div>

      <p className="text-slate-400 text-sm mb-6 leading-relaxed">
        قم باختيار نبرة الإلقاء المفضلة لديك (صوت رجل واثق ورزين) ليقوم نموذج الذكاء الاصطناعي بتوليد الملف الصوتي بجودة ممتازة لتتمكن من سماعه أو تحميله بصيغة MP3/WAV.
      </p>

      {/* Voice Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        {VOICE_OPTIONS.map((voice) => (
          <button
            key={voice.id}
            type="button"
            onClick={() => setSelectedVoice(voice.id)}
            disabled={isGenerating}
            className={`p-4 rounded-2xl text-right border transition-all cursor-pointer ${
              selectedVoice === voice.id
                ? "bg-indigo-600/20 border-indigo-500 text-white"
                : "bg-slate-800/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300"
            }`}
          >
            <div className="font-bold text-sm text-white flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${selectedVoice === voice.id ? "bg-indigo-400 animate-pulse" : "bg-slate-600"}`}></span>
              {voice.name}
            </div>
            <p className="text-xs mt-1 text-slate-400 leading-relaxed">{voice.description}</p>
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        {!audioUrl ? (
          <button
            type="button"
            onClick={handleGenerateSpeech}
            disabled={isGenerating}
            className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-lg shadow-indigo-900/40 hover:shadow-indigo-900/60 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin text-white" />
                <span>جاري توليد الملف الصوتي...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>توليد الإلقاء الصوتي المباشر</span>
              </>
            )}
          </button>
        ) : (
          <div className="w-full flex flex-col md:flex-row items-center gap-4 bg-slate-800/50 p-4 rounded-2xl border border-slate-800">
            {/* Hidden Native Audio Element */}
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={handleAudioEnded}
              className="hidden"
            />

            {/* Main Audio Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="w-12 h-12 bg-emerald-500 hover:bg-emerald-400 text-slate-900 rounded-full flex items-center justify-center shadow-lg transition-all cursor-pointer transform hover:scale-105"
                title={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-slate-900 text-slate-900" /> : <Play className="w-6 h-6 fill-slate-900 text-slate-900 mr-[-2px]" />}
              </button>

              <div className="text-right">
                <div className="text-xs text-slate-400">الملف جاهز الآن</div>
                <div className="text-sm font-bold text-slate-200">صوت {VOICE_OPTIONS.find(v => v.id === selectedVoice)?.name.split(" ")[1]}</div>
              </div>
            </div>

            {/* Playback rate speed selector */}
            <div className="flex items-center gap-1.5 border-r border-l border-slate-800 px-4 py-1">
              <span className="text-xs text-slate-500">السرعة:</span>
              {([0.9, 1, 1.25, 1.5] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => handleRateChange(rate)}
                  className={`px-2 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    playbackRate === rate
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:text-slate-300"
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {/* Quick soundwave anim (only when playing) */}
            <div className="flex items-center gap-1 h-6">
              {[1, 2, 3, 4, 5, 6].map((bar) => (
                <motion.span
                  key={bar}
                  animate={isPlaying ? { height: ["12px", "24px", "8px", "16px", "12px"][bar % 5] } : { height: "6px" }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: bar * 0.1, ease: "easeInOut" }}
                  className="w-1 bg-indigo-500 rounded-full"
                />
              ))}
            </div>

            {/* Download & Regenerate buttons */}
            <div className="mr-auto flex items-center gap-2 w-full md:w-auto">
              <a
                href={audioUrl}
                download={`educational_script_${selectedVoice.toLowerCase()}.wav`}
                className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>تحميل الملف الصوتي MP3/WAV</span>
              </a>

              <button
                type="button"
                onClick={handleGenerateSpeech}
                disabled={isGenerating}
                className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
                title="إعادة التوليد بنبرة أخرى"
              >
                <RefreshCw className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error Output */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-center gap-2 p-4 bg-red-950/40 border border-red-900/50 rounded-2xl text-red-200 text-sm text-right"
        >
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p>{error}</p>
        </motion.div>
      )}
    </div>
  );
}
