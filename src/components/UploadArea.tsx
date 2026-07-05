import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface UploadAreaProps {
  onImageSelected: (base64DataUrl: string) => void;
  onClear: () => void;
  selectedImage: string | null;
  isAnalyzing: boolean;
}

export default function UploadArea({
  onImageSelected,
  onClear,
  selectedImage,
  isAnalyzing,
}: UploadAreaProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to convert File to Base64
  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("عذراً، يجب اختيار ملف صورة صالح فقط (PNG, JPG, JPEG).");
      return;
    }

    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        onImageSelected(e.target.result);
      } else {
        setErrorMessage("حدث خطأ أثناء معالجة ملف الصورة.");
      }
    };
    reader.onerror = () => {
      setErrorMessage("حدث خطأ أثناء قراءة ملف الصورة.");
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    if (!isAnalyzing) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6" id="upload-section">
      <AnimatePresence mode="wait">
        {!selectedImage ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-3xl p-10 cursor-pointer transition-all duration-300 min-h-[280px] ${
              isDragActive
                ? "border-indigo-500 bg-indigo-50/50 scale-[0.99] shadow-inner"
                : "border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50/50 hover:shadow-lg hover:shadow-slate-100"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleChange}
              disabled={isAnalyzing}
            />

            <motion.div
              animate={isDragActive ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
              className="p-5 rounded-2xl bg-indigo-50 text-indigo-600 mb-4"
            >
              <Upload className="w-8 h-8" />
            </motion.div>

            <h3 className="text-lg font-bold text-slate-800 text-center mb-1">
              اسحب وأفلت صورة الدرس هنا، أو اضغط للتصفح
            </h3>
            <p className="text-sm text-slate-500 text-center max-w-sm mb-2">
              يدعم ملفات PNG, JPEG, JPG وبحجم أقصى 10 ميجابايت.
            </p>
            <span className="inline-flex items-center gap-1 text-xs text-indigo-500 font-medium px-2.5 py-1 rounded-md bg-indigo-50">
              <ImageIcon className="w-3.5 h-3.5" />
              سنقوم باستخراج النصوص والمعادلات بنسبة 100% وتحليلها
            </span>

            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute bottom-4 left-4 right-4 flex items-center gap-2 p-3 bg-red-50 text-red-800 rounded-xl border border-red-100 text-xs"
                onClick={(e) => e.stopPropagation()}
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span className="font-medium">{errorMessage}</span>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xl shadow-slate-100 flex flex-col items-center"
          >
            <div className="relative w-full max-h-[300px] overflow-hidden rounded-2xl border border-slate-100 mb-5 bg-slate-50 flex items-center justify-center">
              <img
                src={selectedImage}
                alt="Uploaded Lesson preview"
                className="max-w-full max-h-[300px] object-contain rounded-xl"
                referrerPolicy="no-referrer"
              />
              
              {!isAnalyzing && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClear();
                  }}
                  className="absolute top-3 right-3 p-2 bg-slate-900/80 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors cursor-pointer"
                  title="إلغاء الصورة"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="w-full flex items-center justify-between text-sm text-slate-500 px-2">
              <span className="flex items-center gap-1">
                <ImageIcon className="w-4 h-4 text-indigo-500" />
                تم تحديد الصورة بنجاح
              </span>
              <button
                type="button"
                onClick={onClear}
                disabled={isAnalyzing}
                className="text-red-500 hover:text-red-600 hover:underline font-medium disabled:opacity-50 cursor-pointer"
              >
                تغيير الصورة
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
