import React, { useState, useEffect } from "react";
import { VocabItem } from "../types";
import { 
  BookOpen, 
  Trash2, 
  CheckCircle, 
  HelpCircle, 
  Award, 
  Volume2, 
  RefreshCcw, 
  Bookmark, 
  Sparkles,
  ArrowLeft,
  ArrowRight,
  FileText
} from "lucide-react";

interface VocabNotebookProps {
  vocabList: VocabItem[];
  onRemoveVocab: (phrase: string) => void;
  onUpdateStatus: (phrase: string, status: "learning" | "mastered") => void;
  ideasResponse?: any;
}

export default function VocabNotebook({ vocabList, onRemoveVocab, onUpdateStatus, ideasResponse }: VocabNotebookProps) {
  const [activeTab, setActiveTab] = useState<"list" | "flashcard" | "quiz">("list");
  const [activeCardIdx, setActiveCardIdx] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [playingPhrase, setPlayingPhrase] = useState<string | null>(null);

  // Quiz States
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isQuizAnswered, setIsQuizAnswered] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const handleExportToDoc = () => {
    if (vocabList.length === 0) {
      alert("Không có từ vựng nào để xuất!");
      return;
    }

    let vocabRows = "";
    vocabList.forEach((vocab, idx) => {
      vocabRows += `
        <div style="margin-bottom: 25px; padding-bottom: 15px; border-bottom: 1px solid #e2e8f0;">
          <h3 style="color: #1e3a8a; margin: 0 0 5px 0; font-size: 16px;">${idx + 1}. ${vocab.phrase} <span style="font-size: 12px; color: #64748b; font-weight: normal;">${vocab.ipa || ""}</span></h3>
          <p style="margin: 0 0 5px 0; font-size: 13px; font-weight: bold; color: #334155;"><strong>Definition:</strong> ${vocab.definition.en}</p>
          <p style="margin: 0 0 8px 0; font-size: 12px; color: #475569; font-style: italic;"><strong>Định nghĩa:</strong> ${vocab.definition.vi}</p>
          <p style="margin: 0; font-size: 12px; color: #0f172a; background-color: #f8fafc; padding: 10px; border-left: 3px solid #cbd5e1; border-radius: 4px;"><strong>Example:</strong> "${vocab.example}"</p>
        </div>
      `;
    });

    const contentHtml = `
      <div style="max-w: 800px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0f172a; text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 10px; font-size: 24px;">IELTS SPEAKING VOCABULARY NOTEBOOK</h1>
        <p style="text-align: center; color: #64748b; font-size: 12px;">Được biên soạn tự động bởi IELTS Speaking Assistant</p>
        <div style="margin-top: 30px;">
          ${vocabRows}
        </div>
      </div>
    `;

    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><title>IELTS Speaking Vocab Notebook</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>90</w:Zoom></w:WordDocument></xml><![endif]--><style>body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #334155; }</style></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + contentHtml + footer;
    
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    
    const blob = new Blob(['\ufeff' + sourceHTML], {
      type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    fileDownload.href = url;
    fileDownload.download = `ielts-speaking-vocab-notebook.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const handleExportLessonPlan = () => {
    if (!ideasResponse) {
      alert("Vui lòng chọn một chủ đề hoặc câu hỏi và tạo ý tưởng trước khi xuất đề cương!");
      return;
    }

    let ideasHtml = "";
    ideasResponse.ideas.forEach((idea: any, idx: number) => {
      ideasHtml += `
        <div style="margin-bottom: 25px; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
          <div style="background-color: #f1f5f9; padding: 12px 15px; border-bottom: 1px solid #e2e8f0;">
            <h3 style="margin: 0; color: #1e3a8a; font-size: 14px;">IDEA ${idx + 1}: ${idea.title}</h3>
          </div>
          <div style="padding: 15px; font-size: 13px;">
            <p style="margin: 0 0 10px 0;"><strong>Point:</strong> ${idea.point.en}</p>
            <p style="margin: 0 0 15px 0; color: #475569; font-style: italic;">(Ý chính: ${idea.point.vi})</p>
            
            <p style="margin: 0 0 10px 0;"><strong>Explanation:</strong> ${idea.explanation.en}</p>
            <p style="margin: 0 0 15px 0; color: #475569; font-style: italic;">(Giải thích: ${idea.explanation.vi})</p>
            
            <p style="margin: 0 0 10px 0;"><strong>Example:</strong> ${idea.example.en}</p>
            <p style="margin: 0 0 5px 0; color: #475569; font-style: italic;">(Ví dụ: ${idea.example.vi})</p>
          </div>
        </div>
      `;
    });

    let vocabHtml = "";
    if (vocabList.length > 0) {
      vocabHtml = `<h2 style="color: #1e3a8a; border-bottom: 1.5px solid #2563eb; padding-bottom: 6px; font-size: 18px; margin-top: 35px;">SAVED VOCABULARY</h2>`;
      vocabList.forEach((vocab, idx) => {
        vocabHtml += `
          <div style="margin-bottom: 20px;">
            <h4 style="color: #0f172a; margin: 0 0 4px 0; font-size: 14px;">${idx + 1}. ${vocab.phrase} <span style="font-size: 11px; color: #64748b; font-weight: normal;">${vocab.ipa || ""}</span></h4>
            <p style="margin: 0 0 4px 0; font-size: 12px; color: #334155;"><strong>Definition:</strong> ${vocab.definition.en} <i>(${vocab.definition.vi})</i></p>
            <p style="margin: 0; font-size: 12px; color: #475569; font-style: italic;">Example: "${vocab.example}"</p>
          </div>
        `;
      });
    }

    const contentHtml = `
      <div style="max-w: 800px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #0f172a; text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 10px; font-size: 22px; margin-bottom: 5px;">IELTS SPEAKING LESSON PLAN</h1>
        <p style="text-align: center; color: #64748b; font-size: 11px; margin: 0 0 30px 0;">Biên soạn bởi IELTS Speaking Assistant</p>
        
        <h2 style="color: #1e3a8a; border-bottom: 1.5px solid #2563eb; padding-bottom: 6px; font-size: 18px;">QUESTION</h2>
        <p style="font-size: 16px; font-weight: bold; color: #1e293b; line-height: 1.5; font-style: italic; background-color: #f8fafc; padding: 15px; border-left: 4px solid #3b82f6; border-radius: 4px;">
          "${ideasResponse.question}"
        </p>

        <h2 style="color: #1e3a8a; border-bottom: 1.5px solid #2563eb; padding-bottom: 6px; font-size: 18px; margin-top: 30px;">PEE STRUCTURE OUTLINES</h2>
        ${ideasHtml}

        ${ideasResponse.fluencyTip ? `
          <h2 style="color: #1e3a8a; border-bottom: 1.5px solid #2563eb; padding-bottom: 6px; font-size: 18px; margin-top: 30px;">FLUENCY TIP</h2>
          <p style="font-size: 13px; color: #b45309; background-color: #fffbeb; padding: 15px; border-left: 4px solid #f59e0b; border-radius: 4px; line-height: 1.6;">
            <strong>Strategy:</strong> ${ideasResponse.fluencyTip.en}<br/>
            <span style="font-style: italic; color: #78350f;">(Mẹo: ${ideasResponse.fluencyTip.vi})</span>
          </p>
        ` : ""}

        ${vocabHtml}
      </div>
    `;

    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><title>IELTS Speaking Lesson Plan</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>90</w:Zoom></w:WordDocument></xml><![endif]--><style>body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #334155; }</style></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + contentHtml + footer;
    
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    
    const blob = new Blob(['\ufeff' + sourceHTML], {
      type: 'application/msword'
    });
    
    const url = URL.createObjectURL(blob);
    fileDownload.href = url;
    fileDownload.download = `ielts-speaking-lesson-plan.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      if (playingPhrase === text) {
        setPlayingPhrase(null);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.85;
      utterance.onend = () => setPlayingPhrase(null);
      utterance.onerror = () => setPlayingPhrase(null);

      setPlayingPhrase(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const nextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setActiveCardIdx((prev) => (prev + 1) % vocabList.length);
    }, 150);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setActiveCardIdx((prev) => (prev - 1 + vocabList.length) % vocabList.length);
    }, 150);
  };

  // Setup Quiz Question
  const startQuizQuestion = (idx: number) => {
    if (vocabList.length === 0) return;
    const current = vocabList[idx];
    const standardDistractors = [
      "play a vital role",
      "save valuable time",
      "rely heavily on",
      "in-person interaction",
      "face-to-face interaction",
      "put off",
      "get distracted",
      "instant connectivity"
    ];
    const others = vocabList
      .filter(v => v.phrase.toLowerCase() !== current.phrase.toLowerCase())
      .map(v => v.phrase);
    let pool = others.length >= 3 ? others : [...others, ...standardDistractors.filter(d => d.toLowerCase() !== current.phrase.toLowerCase())];
    pool = pool.sort(() => 0.5 - Math.random());
    const distractors = pool.slice(0, 3);
    const options = [current.phrase, ...distractors].sort(() => 0.5 - Math.random());
    
    setQuizOptions(options);
    setSelectedOption(null);
    setIsQuizAnswered(false);
  };

  useEffect(() => {
    if (activeTab === "quiz" && vocabList.length > 0) {
      startQuizQuestion(quizIdx);
    }
  }, [activeTab, quizIdx, vocabList]);

  const masteredCount = vocabList.filter(v => v.status === "mastered").length;

  return (
    <div id="vocab-notebook-component" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      {/* Header with Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <h3 className="font-sans font-bold text-slate-900 text-base flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-blue-600" />
            My IELTS B1-B2 Vocab Notebook
          </h3>
          <p className="text-xs text-slate-500">
            Lưu trữ từ vựng và luyện tập phản xạ nhanh bằng Flashcard thông minh.
          </p>
        </div>

        {/* Mini stats badges & Export tools */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3 py-1.5 bg-slate-100 rounded-xl text-slate-700 text-xs font-semibold flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-slate-500" />
            <span>Total: <strong>{vocabList.length}</strong></span>
          </div>
          <div className="px-3 py-1.5 bg-blue-50 rounded-xl text-blue-800 text-xs font-semibold flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-blue-600" />
            <span>Mastered: <strong>{masteredCount}</strong></span>
          </div>
          
          <button
            onClick={handleExportToDoc}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-250 transition cursor-pointer flex items-center gap-1.5"
            title="Xuất từ vựng sổ tay ra file Word"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Xuất Sổ Tay</span>
          </button>
          
          {ideasResponse && (
            <button
              onClick={handleExportLessonPlan}
              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-bold rounded-xl border border-indigo-250 transition cursor-pointer flex items-center gap-1.5"
              title="Xuất đề cương câu hỏi & từ vựng hiện tại ra file Word"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>Xuất Đề Cương</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Switches */}
      {vocabList.length > 0 && (
        <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("list")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
              activeTab === "list" 
                ? "bg-white text-slate-900 shadow-sm" 
                : "text-slate-500 hover:text-slate-950"
            }`}
          >
            Notebook List
          </button>
          <button
            onClick={() => {
              setActiveTab("flashcard");
              setActiveCardIdx(0);
              setIsFlipped(false);
            }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
              activeTab === "flashcard" 
                ? "bg-white text-slate-900 shadow-sm" 
                : "text-slate-500 hover:text-slate-950"
            }`}
          >
            Flashcard Quiz
          </button>
          <button
            onClick={() => {
              setActiveTab("quiz");
              setQuizIdx(0);
              setQuizScore(0);
            }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer ${
              activeTab === "quiz" 
                ? "bg-white text-slate-900 shadow-sm" 
                : "text-slate-500 hover:text-slate-950"
            }`}
          >
            Collocation Quiz
          </button>
        </div>
      )}

      {/* Empty State */}
      {vocabList.length === 0 && (
        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200 border-dashed space-y-3.5">
          <div className="p-3 bg-white border border-slate-100 w-fit rounded-full mx-auto shadow-xs text-slate-400">
            <Bookmark className="w-8 h-8 text-blue-600/60" />
          </div>
          <div className="space-y-1">
            <h4 className="font-sans font-bold text-slate-800 text-sm">Sổ tay từ vựng trống</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Hãy nhấn vào biểu tượng Bookmark ở góc từ vựng trong phần bài phân tích ý tưởng phía trên để lưu lại đây.
            </p>
          </div>
        </div>
      )}

      {/* Tab: LIST view */}
      {vocabList.length > 0 && activeTab === "list" && (
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
          {vocabList.map((vocab, index) => {
            const isMastered = vocab.status === "mastered";
            return (
              <div 
                key={vocab.phrase + index}
                className={`p-4 border rounded-2xl flex flex-wrap items-start justify-between gap-4 transition duration-300 ${
                  isMastered 
                    ? "bg-blue-50/10 border-blue-100/70" 
                    : "bg-white border-slate-200 hover:border-blue-500/20"
                }`}
              >
                <div className="space-y-1.5 flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2">
                    <h4 className="font-sans font-extrabold text-blue-900 text-sm flex items-center gap-1.5">
                      {vocab.phrase}
                    </h4>
                    {vocab.ipa && (
                      <span className="text-[10px] text-slate-400 font-mono">
                        {vocab.ipa}
                      </span>
                    )}
                    <button
                      onClick={() => speak(vocab.phrase)}
                      className="p-1 text-slate-400 hover:text-blue-600 rounded transition"
                      title="Listen"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-slate-700">{vocab.definition.en}</p>
                    <p className="text-[11px] text-slate-500 italic">★ {vocab.definition.vi}</p>
                  </div>

                  <p className="text-xs text-slate-500 border-l border-slate-200 pl-2 py-0.5 italic mt-1 bg-slate-50/50 rounded-r-md leading-relaxed">
                    "{vocab.example}"
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 self-center">
                  <button
                    onClick={() => onUpdateStatus(vocab.phrase, isMastered ? "learning" : "mastered")}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                      isMastered 
                        ? "bg-blue-600 text-white border-blue-600" 
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    {isMastered ? "Mastered" : "Mark Mastered"}
                  </button>
                  
                  <button
                    onClick={() => onRemoveVocab(vocab.phrase)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition border border-transparent hover:border-red-100 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab: FLASHCARD view */}
      {vocabList.length > 0 && activeTab === "flashcard" && (
        <div className="space-y-5">
          {/* Deck controller info */}
          <div className="text-center text-xs text-slate-400">
            Card <strong>{activeCardIdx + 1}</strong> of <strong>{vocabList.length}</strong>
          </div>

          {/* Core Interactive Card */}
          <div 
            onClick={() => setIsFlipped(!isFlipped)}
            className="perspective-1000 w-full max-w-md mx-auto h-64 cursor-pointer"
          >
            <div className={`relative w-full h-full duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}>
              
              {/* Card Front: Phrase and sound button only */}
              <div className="absolute w-full h-full backface-hidden bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-between items-center text-center">
                <span className="text-[10px] uppercase font-bold font-mono tracking-wider text-slate-500">
                  IELTS B1-B2 Collocation
                </span>
                
                <div className="space-y-2">
                  <h3 className="font-sans font-black text-blue-400 text-2xl leading-snug tracking-tight">
                    {vocabList[activeCardIdx]?.phrase}
                  </h3>
                  {vocabList[activeCardIdx]?.ipa && (
                    <p className="text-xs font-mono text-slate-400">
                      {vocabList[activeCardIdx]?.ipa}
                    </p>
                  )}
                </div>

                <div className="space-y-1 text-xs text-slate-400 flex flex-col items-center">
                  <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-3 py-1 rounded-full shadow-2xs">
                    <RefreshCcw className="w-3 h-3 text-blue-500" />
                    <span>Click to reveal definition (Lật thẻ)</span>
                  </div>
                </div>
              </div>

              {/* Card Back: Definitions & Examples */}
              <div className="absolute w-full h-full backface-hidden bg-white border-2 border-blue-600 rounded-2xl p-6 shadow-md flex flex-col justify-between rotate-y-180">
                <div className="space-y-3.5 overflow-y-auto">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase font-bold font-mono tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      Meaning & Context
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation(); // prevent flipping back
                        speak(vocabList[activeCardIdx]?.phrase);
                      }}
                      className="p-1.5 bg-slate-50 hover:bg-blue-50 rounded-lg text-slate-600 border border-slate-200/50 transition cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-blue-700" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-900">
                      {vocabList[activeCardIdx]?.definition.en}
                    </p>
                    <p className="text-xs text-slate-500 italic">
                      {vocabList[activeCardIdx]?.definition.vi}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Sample Sentence</span>
                    <p className="text-xs text-slate-700 leading-relaxed font-medium">
                      "{vocabList[activeCardIdx]?.example}"
                    </p>
                  </div>
                </div>

                <div className="text-center text-[10px] text-slate-400">
                  Click anywhere to turn front
                </div>
              </div>

            </div>
          </div>

          {/* Flashcard Nav Buttons */}
          <div className="flex justify-center items-center gap-4 pt-2">
            <button
              onClick={prevCard}
              className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700 transition border border-slate-200/40 shadow-xs cursor-pointer"
              title="Previous Word"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => speak(vocabList[activeCardIdx]?.phrase)}
              className="px-4 py-2 bg-blue-50 text-blue-800 rounded-xl text-xs font-bold border border-blue-200/40 flex items-center gap-1 transition cursor-pointer"
            >
              <Volume2 className="w-4 h-4" /> Listen
            </button>
            <button
              onClick={nextCard}
              className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-700 transition border border-slate-200/40 shadow-xs cursor-pointer"
              title="Next Word"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Tab: QUIZ view */}
      {vocabList.length > 0 && activeTab === "quiz" && (
        <div className="space-y-6 max-w-lg mx-auto bg-slate-50 border border-slate-200/60 rounded-2xl p-6 animate-fadeIn">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-500">Question <strong>{quizIdx + 1}</strong> of <strong>{vocabList.length}</strong></span>
            <span className="font-mono bg-blue-50 text-blue-800 px-2 py-0.5 rounded font-bold">Score: {quizScore}</span>
          </div>

          {/* Question card */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Context / Definition (Định nghĩa):</span>
              <p className="text-xs font-bold text-slate-850 leading-snug">
                {vocabList[quizIdx]?.definition.en}
              </p>
              <p className="text-[11px] text-slate-500 italic">
                ★ {vocabList[quizIdx]?.definition.vi}
              </p>
            </div>

            <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fill in the blank (Điền vào chỗ trống):</span>
              <p className="text-xs font-medium text-slate-850 leading-relaxed italic">
                "{vocabList[quizIdx] ? vocabList[quizIdx].example.replace(new RegExp(vocabList[quizIdx].phrase, "gi"), "_______") : ""}"
              </p>
            </div>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-2.5">
            {quizOptions.map((option, idx) => {
              const isCorrectOption = option.toLowerCase() === vocabList[quizIdx]?.phrase.toLowerCase();
              const isSelected = selectedOption === option;
              
              let btnClass = "bg-white border-slate-200 hover:border-blue-500 text-slate-700 hover:bg-slate-50/50";
              if (isQuizAnswered) {
                if (isCorrectOption) {
                  btnClass = "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold";
                } else if (isSelected) {
                  btnClass = "bg-red-50 border-red-300 text-red-800 font-bold";
                } else {
                  btnClass = "bg-white border-slate-100 opacity-60";
                }
              } else if (isSelected) {
                btnClass = "bg-blue-50 border-blue-300 text-blue-800 font-bold";
              }

              return (
                <button
                  key={idx}
                  disabled={isQuizAnswered}
                  onClick={() => setSelectedOption(option)}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition-all duration-150 flex items-center justify-between cursor-pointer ${btnClass}`}
                >
                  <span>{option}</span>
                  {isQuizAnswered && isCorrectOption && <span className="text-emerald-600 font-bold">✓</span>}
                  {isQuizAnswered && isSelected && !isCorrectOption && <span className="text-red-600 font-bold">✗</span>}
                </button>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex justify-end pt-2">
            {!isQuizAnswered ? (
              <button
                disabled={!selectedOption}
                onClick={() => {
                  setIsQuizAnswered(true);
                  if (selectedOption?.toLowerCase() === vocabList[quizIdx]?.phrase.toLowerCase()) {
                    setQuizScore(prev => prev + 1);
                  }
                }}
                className="px-5 py-2 text-xs bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl disabled:bg-slate-200 cursor-pointer shadow-xs transition"
              >
                Submit Answer (Gửi đáp án)
              </button>
            ) : (
              <button
                onClick={() => {
                  if (quizIdx + 1 < vocabList.length) {
                    setQuizIdx(prev => prev + 1);
                  } else {
                    // Reset Quiz
                    setQuizIdx(0);
                    setQuizScore(0);
                    alert("Chúc mừng bạn đã hoàn thành bài ôn tập từ vựng!");
                  }
                }}
                className="px-5 py-2 text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer shadow-xs transition"
              >
                {quizIdx + 1 < vocabList.length ? "Next Question (Câu tiếp theo) →" : "Restart Quiz (Làm lại)"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
