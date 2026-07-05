import { useState, useEffect } from "react";
import { Sparkles, RefreshCw, AlertCircle, HelpCircle, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Header from "./components/Header";
import UploadArea from "./components/UploadArea";
import ScriptDetails from "./components/ScriptDetails";
import VoiceSynthesizer from "./components/VoiceSynthesizer";
import { AnalysisResult } from "./types";

const LOADING_HINTS = [
  "جاري استخراج وقراءة المعادلات والرموز العلمية من اللوحة بنسبة 100%...",
  "جاري إهمال تفاصيل التصميم الشكلي والألوان للتركيز التام على بنية الدرس...",
  "جاري صياغة سكربت تعليمي تفاعلي وبليغ غني بالمعلومات (يستغرق قراءته أكثر من 60 ثانية)...",
  "جاري موازنة وتدقيق النص ليكون بين 130 و 160 كلمة باللغة العربية الفصحى...",
  "جاري توليد ملاحظات وتوجيهات الإلقاء المثالية وتحديد مواضع التوقف والتركيز...",
];

export default function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingHintIndex, setLoadingHintIndex] = useState(0);

  // Cycle loading hint messages every 4 seconds when analyzing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAnalyzing) {
      interval = setInterval(() => {
        setLoadingHintIndex((prev) => (prev + 1) % LOADING_HINTS.length);
      }, 4000);
    } else {
      setLoadingHintIndex(0);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const handleImageSelected = (base64DataUrl: string) => {
    setSelectedImage(base64DataUrl);
    setAnalysisResult(null);
    setError(null);
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const response = await fetch("/api/analyze-lesson", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: selectedImage }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "فشل الخادم في معالجة وتحليل صورة الدرس.");
      }

      const result: AnalysisResult = await response.json();
      setAnalysisResult(result);

      // Smooth scroll to results
      setTimeout(() => {
        const resultsEl = document.getElementById("results-section");
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "حدث خطأ غير متوقع أثناء عملية التحليل. يرجى تجربة ملف آخر.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center pb-20 selection:bg-indigo-500 selection:text-white" style={{ direction: "rtl" }}>
      {/* Visual Header */}
      <Header />

      <main className="w-full max-w-4xl mx-auto px-4 mt-8 space-y-8 flex-grow">
        
        {/* Step 1: Image Upload */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">1</span>
            <h2 className="text-lg font-bold text-slate-800">تحميل مستند أو صورة الدرس</h2>
          </div>
          
          <UploadArea
            onImageSelected={handleImageSelected}
            onClear={handleClearImage}
            selectedImage={selectedImage}
            isAnalyzing={isAnalyzing}
          />
        </div>

        {/* Action Button */}
        {selectedImage && !analysisResult && !isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex justify-center px-4"
          >
            <button
              type="button"
              onClick={handleAnalyze}
              className="w-full max-w-md py-4 px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-2xl shadow-xl shadow-indigo-100 hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:scale-[1.01]"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>تحليل الدرس واستخراج السكربت الصوتي</span>
            </button>
          </motion.div>
        )}

        {/* Step 2: Analysis loading state */}
        <AnimatePresence mode="wait">
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white border border-slate-200 rounded-3xl p-10 shadow-xl shadow-slate-100 flex flex-col items-center text-center max-w-2xl mx-auto"
            >
              <div className="relative flex items-center justify-center w-16 h-16 mb-6">
                <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-20 animate-ping"></span>
                <div className="p-4 rounded-full bg-indigo-100 text-indigo-600">
                  <RefreshCw className="w-8 h-8 animate-spin" />
                </div>
              </div>

              <h3 className="text-xl font-black text-slate-800 mb-2">
                جاري تحليل الدرس بدقة تعليمية متناهية...
              </h3>
              
              <div className="h-10 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={loadingHintIndex}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-sm text-slate-500 font-medium max-w-md"
                  >
                    {LOADING_HINTS[loadingHintIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="w-full max-w-xs bg-slate-100 h-1.5 rounded-full mt-6 overflow-hidden">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "95%" }}
                  transition={{ duration: 15, ease: "easeOut" }}
                  className="bg-indigo-600 h-full rounded-full"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Errors Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 max-w-2xl mx-auto text-red-800 text-right"
          >
            <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold">حدث خطأ أثناء المعالجة</h4>
              <p className="text-sm text-red-700">{error}</p>
              <p className="text-xs text-red-600 mt-2 font-light">
                إذا كان الخطأ يتعلق بمفتاح API، يرجى التحقق من إعداد مفتاح <strong>GEMINI_API_KEY</strong> في الإعدادات الجانبية للـ Secrets.
              </p>
            </div>
          </motion.div>
        )}

        {/* Step 3: Analysis Results Container */}
        {analysisResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Header divider */}
            <div className="flex items-center gap-2 px-2 mt-4">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">2</span>
              <h2 className="text-lg font-bold text-slate-800">مخرجات التحليل والسكربت المحرر</h2>
            </div>

            {/* Structured details with copy, stats & tabs */}
            <ScriptDetails result={analysisResult} />

            {/* Header divider */}
            <div className="flex items-center gap-2 px-2 mt-4">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">3</span>
              <h2 className="text-lg font-bold text-slate-800">توليد وسماع الإلقاء الصوتي</h2>
            </div>

            {/* Real audio synthesizer from Gemini TTS */}
            <VoiceSynthesizer scriptText={analysisResult.scriptText} />
          </motion.div>
        )}

      </main>

      {/* Aesthetic Footer */}
      <footer className="w-full py-8 mt-16 text-center text-xs text-slate-400 border-t border-slate-100 max-w-4xl mx-auto">
        <p>© 2026 محلل الدروس والسكربت الصوتي التعليمي. تم تطويره كخبير ومحلل نصوص متطور مدعوم بنماذج Gemini.</p>
        <p className="mt-1 text-slate-300 font-light">توليد صوتي فوري رزين ومطابق تام لشروط الإلقاء.</p>
      </footer>
    </div>
  );
}
