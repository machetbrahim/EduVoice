export interface AnalysisResult {
  lessonTitle: string;
  summary: string;
  extractedText: string;
  scriptText: string;
  deliveryNotes: string;
}

export type VoiceName = "Charon" | "Fenrir" | "Zephyr";

export interface VoiceOption {
  id: VoiceName;
  name: string;
  description: string;
}

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: "Charon",
    name: "صوت قارون (Charon)",
    description: "نبرة رزينة، واثقة، وعميقة - مثالية للدروس العلمية والرياضيات.",
  },
  {
    id: "Fenrir",
    name: "صوت فينرير (Fenrir)",
    description: "نبرة قوية، حيوية، ومتحمسة - مثالية للتحفيز والدروس التفاعلية.",
  },
  {
    id: "Zephyr",
    name: "صوت زيفير (Zephyr)",
    description: "نبرة دافئة، هادئة، وودودة - مثالية للشرح المبسط والعلوم الإنسانية.",
  },
];
