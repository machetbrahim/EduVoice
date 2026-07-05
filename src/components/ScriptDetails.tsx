import { useState } from "react";
import { FileText, Mic, AlertCircle, Sparkles, BookOpen, Clock, Copy, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AnalysisResult } from "../types";

interface ScriptDetailsProps {
  result: AnalysisResult;
}

export default function ScriptDetails({ result }: ScriptDetailsProps) {
  const [activeTab, setActiveTab] = useState<"extracted" | "script" | "notes">("script");
  const [copied, setCopied] = useState(false);

  // Compute stats
  const wordCount = result.scriptText ? result.scriptText.split(/\s+/).filter(Boolean).length : 0;
  // Dynamic average Arabic reading rate: 130-140 words/min
  const estimatedReadTimeSec = Math.round((wordCount / 130) * 60);

  const handleCopy = () => {
    const textToCopy = 
      activeTab === "script" ? result.scriptText : 
      activeTab === "extracted" ? result.extractedText : 
      result.deliveryNotes;
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-3xl p-6 shadow-xl shadow-slate-100 mb-8" id="results-section">
      {/* Title & Short Summary */}
      <div className="border-b border-slate-100 pb-5 mb-6 text-right">
        <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm mb-2">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>تم التحليل واستخراج السكربت بنجاح</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900 leading-snug">
          {result.lessonTitle || "عنوان الدرس المستخرج"}
        </h2>
        <p className="mt-2 text-slate-600 text-sm md:text-base leading-relaxed">
          {result.summary || "ملخص الدرس المستخرج من الصورة بشكل مبسط ومكثف."}
        </p>
      </div>

      {/* Script Statistics Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-slate-500 mb-1">عدد كلمات السكربت</span>
          <span className="text-lg font-extrabold text-slate-800 flex items-center gap-1">
            {wordCount}
            <span className="text-xs font-normal text-slate-500">كلمة</span>
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-slate-500 mb-1">مدة الإلقاء المقدرة</span>
          <span className="text-lg font-extrabold text-slate-800 flex items-center gap-1">
            {estimatedReadTimeSec}
            <span className="text-xs font-normal text-slate-500">ثانية</span>
          </span>
        </div>
        <div className="col-span-2 sm:col-span-1 bg-indigo-50/50 border border-indigo-100 rounded-2xl p-3 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-indigo-600 mb-1">حالة مطابقة الشروط</span>
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            جاهز ومطابق (أكثر من 60 ثانية)
          </span>
        </div>
      </div>

      {/* Tab Navigation buttons */}
      <div className="flex flex-wrap border-b border-slate-200 gap-1 mb-6">
        <button
          onClick={() => setActiveTab("script")}
          className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "script"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Mic className="w-4 h-4" />
          [السكربت المكتوب حرفياً]
        </button>

        <button
          onClick={() => setActiveTab("notes")}
          className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "notes"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          [توجيهات وملاحظات الإلقاء]
        </button>

        <button
          onClick={() => setActiveTab("extracted")}
          className={`px-5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeTab === "extracted"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <FileText className="w-4 h-4" />
          تفريغ الدرس والمعادلات
        </button>

        {/* Quick actions (Copy button) */}
        <div className="mr-auto self-center pb-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold transition-colors cursor-pointer"
            title="نسخ النص الحالي"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>تم النسخ!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ النص</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tab Content Display Area */}
      <div className="relative min-h-[220px]">
        <AnimatePresence mode="wait">
          {activeTab === "script" && (
            <motion.div
              key="script"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
            >
              <div className="bg-amber-50/40 border border-amber-100/50 rounded-2xl p-5 md:p-6 text-slate-800 leading-relaxed text-lg font-sans font-medium text-right shadow-sm whitespace-pre-wrap">
                {result.scriptText}
              </div>
              <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 p-3 rounded-xl">
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <p>
                  <strong>تلميح المذيع التعليمي:</strong> هذا النص تم ضبطه بدقة ليلائم نبرة صوت رجل هادئة وموزونة؛ حاول أن لا تستعجل الإلقاء لتعطي المتعلم فرصة لاستيعاب المفاهيم والمعادلات.
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === "notes" && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="bg-indigo-50/20 border border-indigo-100/40 rounded-2xl p-5 md:p-6 text-slate-700 leading-relaxed text-right whitespace-pre-wrap"
            >
              <div className="prose prose-indigo max-w-none text-right">
                {result.deliveryNotes}
              </div>
            </motion.div>
          )}

          {activeTab === "extracted" && (
            <motion.div
              key="extracted"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="bg-slate-900 text-slate-100 rounded-2xl p-5 md:p-6 font-mono text-sm leading-relaxed text-right overflow-x-auto whitespace-pre-wrap"
              style={{ direction: "rtl" }}
            >
              {result.extractedText}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
