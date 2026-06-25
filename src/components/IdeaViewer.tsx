import React, { useState } from "react";
import { Idea, VocabItem, IdeaBankResponse } from "../types";
import { 
  Volume2, 
  Bookmark, 
  BookmarkCheck, 
  Lightbulb, 
  BookOpen, 
  Languages, 
  VolumeX,
  Play,
  Share2,
  Sparkles,
  Info
} from "lucide-react";

interface IdeaViewerProps {
  data: IdeaBankResponse | null;
  loading: boolean;
  savedVocab: VocabItem[];
  onToggleSaveVocab: (item: VocabItem) => void;
  apiKey?: string;
}

export default function IdeaViewer({ data, loading, savedVocab, onToggleSaveVocab, apiKey }: IdeaViewerProps) {
  const [bilingual, setBilingual] = useState<boolean>(true);
  const [playingText, setPlayingText] = useState<string | null>(null);

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      // Cancel previous speaking
      window.speechSynthesis.cancel();

      if (playingText === text) {
        setPlayingText(null);
        return;
      }

      const cleanText = text.replace(/[()]/g, ""); // clean parentheses
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "en-US";
      utterance.rate = 0.9; // Slightly slower for intermediate learning comfort

      utterance.onend = () => {
        setPlayingText(null);
      };

      utterance.onerror = () => {
        setPlayingText(null);
      };

      setPlayingText(text);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  const isVocabSaved = (phrase: string) => {
    return savedVocab.some(v => v.phrase.toLowerCase() === phrase.toLowerCase());
  };

  if (loading) {
    return (
      <div id="idea-viewer-loading" className="bg-slate-100 border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-sm min-h-[450px]">
        <div className="relative flex items-center justify-center">
          <div className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-blue-400 opacity-75"></div>
          <div className="relative rounded-full h-6 w-6 bg-blue-600"></div>
        </div>
        <div className="space-y-1">
          <h3 className="font-sans font-bold text-slate-900 text-lg">Architecting Your Speaking Route...</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Hệ thống đang chia tách ý tưởng theo sơ đồ Point - Explain - Example và sàng lọc từ vựng cấp độ B1-B2.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div id="idea-viewer-empty" className="bg-slate-100 border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-sm min-h-[450px] text-slate-400">
        <div className="p-4 bg-white rounded-full shadow-sm w-fit border border-slate-200">
          <BookOpen className="w-10 h-10 text-blue-600/60" />
        </div>
        <div className="space-y-1.5 max-w-md mx-auto">
          <h3 className="font-sans font-bold text-slate-900 text-base">Select or Ask a Question</h3>
          <p className="text-xs text-slate-500">
            Hãy chọn một câu hỏi mẫu ở cột bên trái hoặc tự nhập chủ đề bạn quan tâm để AI đề xuất lộ trình ý tưởng tối ưu nhất.
          </p>
        </div>
      </div>
    );
  }

  const sourceLabel = () => {
    if (data.source === "offline-database") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] bg-slate-200 text-slate-700 font-mono font-bold px-2 py-0.5 rounded">
          <Info className="w-2.5 h-2.5 text-slate-500" /> Standard Preset (Offline)
        </span>
      );
    } else if (data.source === "offline-fallback-mock") {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] bg-amber-100 text-amber-800 font-mono font-bold px-2 py-0.5 rounded">
          <Sparkles className="w-2.5 h-2.5 text-amber-700" /> Offline Fallback AI
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] bg-blue-50 text-blue-800 font-mono font-bold px-2 py-0.5 rounded">
          <Sparkles className="w-2.5 h-2.5 text-blue-700" /> Live Gemini AI Active
        </span>
      );
    }
  };

  return (
    <div id="idea-viewer" className="space-y-6">
      {/* Header Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {sourceLabel()}
          
          {/* Controls */}
          <button
            onClick={() => setBilingual(!bilingual)}
            className={`text-xs px-3 py-1.5 rounded-xl border flex items-center gap-1.5 font-medium transition cursor-pointer ${
              bilingual 
                ? "bg-blue-50 text-blue-800 border-blue-200" 
                : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            {bilingual ? "Bilingual (Song ngữ)" : "English Only"}
          </button>
        </div>

        <div>
          <span className="text-[10px] font-mono tracking-widest font-bold text-slate-400 uppercase">
            IELTS Speaking Part 3 Question
          </span>
          <h2 className="font-sans font-bold italic text-slate-800 text-xl mt-1 leading-relaxed">
            "{data.question}"
          </h2>
        </div>

        {data.source === "offline-fallback-mock" && (
          <div className="p-3.5 bg-amber-50 border border-amber-200/60 rounded-xl text-xs text-amber-900 flex gap-2.5 items-start">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Bạn đang xem câu trả lời mẫu ngoại tuyến. Để kích hoạt Gemini AI tạo lộ trình ý tưởng và từ vựng riêng biệt cho câu hỏi này, vui lòng nhấn nút <strong>Settings</strong> ở góc trên bên phải màn hình và lưu API Key của bạn.
            </p>
          </div>
        )}
      </div>

      {/* PEE Ideas List */}
      <div className="space-y-4">
        <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest px-1">
          Structured PEE Ideas (Hướng đi ý tưởng)
        </h3>

        <div className="space-y-6">
          {data.ideas.map((idea, index) => {
            const isEven = index % 2 === 1;
            const themeColor = isEven ? "indigo" : "blue";
            
            return (
              <div 
                key={index} 
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
              >
                {/* Card Header */}
                <div className={`${isEven ? "bg-indigo-50 border-indigo-100 text-indigo-900" : "bg-blue-50 border-blue-100 text-blue-900"} px-6 py-3 border-b flex items-center justify-between`}>
                  <div className="flex items-center">
                    <span className={`${isEven ? "bg-indigo-600" : "bg-blue-600"} text-white w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold mr-3`}>
                      {index + 1 < 10 ? `0${index + 1}` : index + 1}
                    </span>
                    <h3 className="font-bold uppercase tracking-wide text-xs">
                      💡 Idea: {idea.title}
                    </h3>
                  </div>
                  
                  <button
                    onClick={() => speak(`${idea.point.en}. ${idea.explanation.en}. ${idea.example.en}`)}
                    className="p-1.5 bg-white hover:bg-slate-100 rounded-lg text-slate-600 border border-slate-200 shadow-sm transition cursor-pointer"
                    title="Read complete answer path"
                  >
                    {playingText === `${idea.point.en}. ${idea.explanation.en}. ${idea.example.en}` ? (
                      <VolumeX className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* P-E-E Flow */}
                <div className="p-6 space-y-5">
                  {/* Point */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-black uppercase block tracking-wider ${isEven ? "text-indigo-600" : "text-blue-600"}`}>
                        Point
                      </span>
                      <button 
                        onClick={() => speak(idea.point.en)}
                        className="text-slate-400 hover:text-blue-600 p-0.5"
                      >
                        <Play className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <p className="text-lg leading-snug font-medium text-slate-850">{idea.point.en}</p>
                    {bilingual && (
                      <p className="text-sm text-slate-500 italic leading-relaxed">{idea.point.vi}</p>
                    )}
                  </div>

                  {/* Explanation & Example Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
                    {/* Explanation */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-slate-400 uppercase block tracking-wider">
                          Explanation
                        </span>
                        <button 
                          onClick={() => speak(idea.explanation.en)}
                          className="text-slate-400 hover:text-indigo-600 p-0.5"
                        >
                          <Play className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed font-sans">{idea.explanation.en}</p>
                      {bilingual && (
                        <p className="text-xs text-slate-500 leading-relaxed italic">{idea.explanation.vi}</p>
                      )}
                    </div>

                    {/* Example */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-slate-400 uppercase block tracking-wider">
                          Example
                        </span>
                        <button 
                          onClick={() => speak(idea.example.en)}
                          className="text-slate-400 hover:text-sky-600 p-0.5"
                        >
                          <Play className="w-2.5 h-2.5" />
                        </button>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{idea.example.en}</p>
                      {bilingual && (
                        <p className="text-xs text-slate-500 leading-relaxed italic">{idea.example.vi}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vocabulary Builder (CEFR B1-B2) */}
      {data.vocabulary && data.vocabulary.length > 0 && (
        <div className="bg-slate-100 rounded-2xl p-6 border border-slate-200 space-y-4">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center">
            <span className="mr-2">🔑</span> Essential Vocabulary (B1-B2 collocations)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.vocabulary.map((vocab, index) => {
              const saved = isVocabSaved(vocab.phrase);
              return (
                <div 
                  key={index}
                  className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between hover:border-blue-500/30 transition duration-300"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <h4 className="font-sans font-extrabold text-slate-800 text-sm">
                          {vocab.phrase}
                        </h4>
                        {vocab.ipa && (
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">
                            {vocab.ipa}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => onToggleSaveVocab(vocab)}
                        className={`p-1 rounded-lg border transition cursor-pointer ${
                          saved 
                            ? "bg-blue-50 text-blue-700 border-blue-200" 
                            : "bg-slate-50 hover:bg-slate-100 text-slate-400 border-slate-200"
                        }`}
                        title={saved ? "Remove from Notebook" : "Save to Notebook"}
                      >
                        {saved ? (
                          <BookmarkCheck className="w-3.5 h-3.5 text-blue-600" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Definition:</span>
                      <p className="text-xs text-slate-700 font-semibold">
                        {vocab.definition.en}
                      </p>
                      {bilingual && (
                        <p className="text-[11px] text-slate-500 italic">
                          {vocab.definition.vi}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1">
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">IELTS Example:</span>
                      <button
                        onClick={() => speak(vocab.example)}
                        className="p-0.5 text-slate-400 hover:text-blue-600"
                      >
                        <Volume2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 italic leading-relaxed">
                      "{vocab.example}"
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fluency Tips Card */}
      {data.fluencyTip && (
        <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200 border-dashed relative">
          <div className="absolute -top-3 left-6 bg-amber-400 text-white text-[10px] font-bold px-2 py-0.5 rounded">🚀 QUICK TIP</div>
          <div className="space-y-1">
            <h4 className="text-amber-900 text-sm font-semibold mb-2">
              Fluency Strategy:
            </h4>
            <p className="text-amber-800 text-xs leading-relaxed">
              {data.fluencyTip.en}
            </p>
            {bilingual && (
              <p className="text-[11px] text-amber-800 leading-relaxed italic mt-1 border-t border-amber-200/30 pt-1">
                💡 {data.fluencyTip.vi}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
