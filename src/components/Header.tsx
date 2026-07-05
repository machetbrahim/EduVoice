import { BookOpen, Mic, GraduationCap } from "lucide-react";
import { motion } from "motion/react";

export default function Header() {
  return (
    <header className="w-full text-center py-8 px-4 bg-gradient-to-b from-slate-50 to-transparent border-b border-slate-100">
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center">
        {/* Animated Brand Logo Badge */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative flex items-center justify-center w-20 h-20 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-100 mb-5"
        >
          <GraduationCap className="w-10 h-10 text-white" />
          <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-lg shadow-md flex items-center justify-center">
            <Mic className="w-4 h-4" />
          </div>
        </motion.div>

        {/* Brand Title */}
        <motion.h1 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 font-sans"
        >
          مُحَلِّلُ الدُّروسِ والسكربت الصوتي التعليمي
        </motion.h1>

        {/* Brand Subtitle */}
        <motion.p 
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-3 text-slate-600 text-base md:text-lg max-w-2xl font-light leading-relaxed"
        >
          أداة متقدمة للمحللين والمعلمين؛ ارفع صورة الدرس (شرح، معادلات، أو لوحة) لتحويلها لسكربت إلقاء ناطق يعبر عن كامل تفاصيل المادة التعليمية بدقة وبأسلوب بليغ وواثق.
        </motion.p>

        {/* Core Constraints Tags */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap gap-2 justify-center mt-5"
        >
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
            <BookOpen className="w-3.5 h-3.5" />
            تحليل نصوص ومعادلات 100%
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
            <Mic className="w-3.5 h-3.5" />
            توليد سكربت بمدى &gt; 60 ثانية
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100">
            صوت رجالي رزين وواثق
          </span>
        </motion.div>
      </div>
    </header>
  );
}
