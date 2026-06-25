import React, { useState, useEffect } from "react";
import TopicSelector from "./components/TopicSelector";
import IdeaViewer from "./components/IdeaViewer";
import VoicePractice from "./components/VoicePractice";
import VocabNotebook from "./components/VocabNotebook";
import { VocabItem, IdeaBankResponse } from "./types";
import { 
  Sparkles, 
  BookOpen, 
  Mic, 
  Bookmark, 
  HelpCircle,
  GraduationCap,
  ArrowUpRight,
  Key,
  Settings,
  X,
  Check
} from "lucide-react";

export default function App() {
  const [selectedQuestion, setSelectedQuestion] = useState<string>(
    "How has technology changed the way we communicate with each other?"
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>("technology");
  const [ideasResponse, setIdeasResponse] = useState<IdeaBankResponse | null>(null);
  const [loadingIdeas, setLoadingIdeas] = useState<boolean>(false);
  const [savedVocab, setSavedVocab] = useState<VocabItem[]>([]);
  const [activeTab, setActiveTab] = useState<"architect" | "practice" | "notebook">("architect");
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("user-gemini-api-key") || "");
  const [selectedModel, setSelectedModel] = useState<string>(() => localStorage.getItem("user-gemini-model") || "gemini-3-flash-preview");
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [tempKey, setTempKey] = useState<string>("");
  const [targetLevel, setTargetLevel] = useState<"intermediate" | "advanced">("intermediate");
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Force show API key modal on launch if key is missing
  const [showMandatoryModal, setShowMandatoryModal] = useState<boolean>(!apiKey);

  // Load Saved Vocabulary from LocalStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("ielts-speaking-vocab");
    if (stored) {
      try {
        setSavedVocab(JSON.parse(stored));
      } catch (e) {
        console.error("Error parsing stored vocab", e);
      }
    }
  }, []);

  // Fetch Ideas whenever a new question, targetLevel or model is selected
  useEffect(() => {
    if (selectedQuestion) {
      fetchIdeas(selectedQuestion, selectedTopicId);
    }
  }, [selectedQuestion, selectedTopicId, targetLevel, selectedModel]);

  const fetchIdeas = async (question: string, topicId?: string) => {
    setLoadingIdeas(true);
    setGenerationError(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (apiKey) {
        headers["x-gemini-api-key"] = apiKey;
      }
      const response = await fetch("/api/generate-ideas", {
        method: "POST",
        headers,
        body: JSON.stringify({ question, topicId, targetLevel, model: selectedModel }),
      });
      if (response.ok) {
        const data = await response.json();
        setIdeasResponse(data);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || "Failed to fetch ideas");
      }
    } catch (error: any) {
      console.error("Error loading speaking ideas:", error);
      setGenerationError(error.message || "Failed to load speaking ideas.");
      setIdeasResponse(null);
    } finally {
      setLoadingIdeas(false);
    }
  };

  const handleSelectQuestion = (questionText: string, topicId?: string) => {
    setSelectedQuestion(questionText);
    if (topicId) {
      setSelectedTopicId(topicId);
    } else {
      setSelectedTopicId("");
    }
    // Auto shift view back to the Architect to view the new ideas!
    setActiveTab("architect");
  };

  const handleToggleSaveVocab = (item: VocabItem) => {
    setSavedVocab((prev) => {
      const exists = prev.some((v) => v.phrase.toLowerCase() === item.phrase.toLowerCase());
      let updated;
      if (exists) {
        updated = prev.filter((v) => v.phrase.toLowerCase() !== item.phrase.toLowerCase());
      } else {
        const newItem: VocabItem = {
          ...item,
          status: "learning",
          savedAt: new Date().toISOString(),
        };
        updated = [...prev, newItem];
      }
      localStorage.setItem("ielts-speaking-vocab", JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveVocab = (phrase: string) => {
    setSavedVocab((prev) => {
      const updated = prev.filter((v) => v.phrase.toLowerCase() !== phrase.toLowerCase());
      localStorage.setItem("ielts-speaking-vocab", JSON.stringify(updated));
      return updated;
    });
  };

  const handleUpdateVocabStatus = (phrase: string, status: "learning" | "mastered") => {
    setSavedVocab((prev) => {
      const updated = prev.map((v) => {
        if (v.phrase.toLowerCase() === phrase.toLowerCase()) {
          return { ...v, status };
        }
        return v;
      });
      localStorage.setItem("ielts-speaking-vocab", JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased pb-12 selection:bg-blue-200">
      
      {/* Decorative Warm Top Edge */}
      <div className="h-1.5 bg-blue-600 w-full" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Classical Editorial Header */}
        <header className="border-b border-slate-200 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-600 font-mono text-xs font-bold tracking-widest uppercase">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              IELTS Specialist Series ({targetLevel === "advanced" ? "C1-C2 CEFR" : "B1-B2 CEFR"})
            </div>
            <h1 className="font-sans font-black text-slate-900 text-3xl md:text-4xl tracking-tight leading-none">
              IELTS Speaking Assistant
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Trợ lý thông minh cho IELTS Speaking Part 3. Luyện nói trực tiếp, sửa phát âm, gỡ băng và gợi ý từ vựng nâng điểm theo cấu trúc <strong>Point - Explain - Example</strong>.
            </p>
          </div>

          {/* Quick Stats & Config Banner */}
          <div className="flex items-center gap-3">
            {/* Target Level Switch */}
            <div className="flex bg-white border border-slate-200 rounded-2xl p-1 shadow-sm shrink-0">
              <button
                onClick={() => setTargetLevel("intermediate")}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-xl transition-all duration-200 cursor-pointer ${
                  targetLevel === "intermediate"
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                B1-B2 (5.5 - 6.5)
              </button>
              <button
                onClick={() => setTargetLevel("advanced")}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-xl transition-all duration-200 cursor-pointer ${
                  targetLevel === "advanced"
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                C1-C2 (7.0 - 8.0)
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a 
                href="https://aistudio.google.com/api-keys" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[10px] md:text-xs font-bold text-red-500 hover:text-red-650 underline shrink-0 mr-1 animate-pulse"
              >
                Lấy API key để sử dụng app
              </a>
              <button
                onClick={() => {
                  setTempKey(apiKey);
                  setShowSettings(!showSettings);
                }}
                className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl p-3 shadow-sm transition text-xs font-bold text-slate-700 cursor-pointer shrink-0"
              >
                <Settings className={`w-4 h-4 text-slate-500 ${showSettings ? "rotate-45" : ""}`} />
                {apiKey ? "Settings" : "Gemini: Offline Mode"}
              </button>
            </div>

            <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl p-3.5 pr-5 shadow-sm">
              <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wide text-slate-400 block font-semibold">Active AI Architect</span>
                <p className="text-xs text-slate-800 font-bold flex items-center gap-1">
                  {selectedModel.includes("flash") ? "Gemini 3.5 Flash" : "Gemini 3.5 Pro"} <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Settings Panel */}
        {showSettings && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-2">
                <Key className="w-4 h-4 text-blue-600" />
                Cấu hình API Key & Chọn Model (Gemini Configuration)
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Model Selector Cards */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Chọn Model AI (AI Model Selection)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { id: "gemini-3-flash-preview", title: "Gemini 3.5 Flash (Nhanh & Tối ưu)", desc: "Phù hợp để load ý tưởng nhanh và chấm phát âm" },
                  { id: "gemini-3-pro-preview", title: "Gemini 3.5 Pro (Thông minh & Sâu sắc)", desc: "Khuyên dùng cho viết lại đoạn văn và phân tích ngữ pháp sâu" },
                  { id: "gemini-2.5-flash", title: "Gemini 2.5 Flash", desc: "Model dự phòng tốc độ cao" }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedModel(item.id);
                      localStorage.setItem("user-gemini-model", item.id);
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition ${
                      selectedModel === item.id 
                        ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500/25" 
                        : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                    }`}
                  >
                    <h4 className="text-xs font-bold text-slate-850 flex items-center gap-1.5">
                      {selectedModel === item.id && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      {item.title}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Gemini API Key
              </label>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                API key được lưu trữ an toàn trên trình duyệt của bạn. Lấy key miễn phí hoặc cấu hình tại <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline font-semibold">Google AI Studio</a>.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                  placeholder="Nhập GEMINI_API_KEY của bạn..."
                  className="flex-1 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:bg-white text-slate-800 transition"
                />
                <button
                  onClick={() => {
                    setApiKey(tempKey);
                    localStorage.setItem("user-gemini-api-key", tempKey);
                    setShowSettings(false);
                  }}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition"
                >
                  Lưu Key
                </button>
                {apiKey && (
                  <button
                    onClick={() => {
                      setApiKey("");
                      localStorage.removeItem("user-gemini-api-key");
                      setTempKey("");
                      setShowSettings(false);
                    }}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-red-600 border border-slate-200 font-bold text-xs rounded-xl cursor-pointer transition"
                  >
                    Xóa Key
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Bento Grid Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Navigation Sidebar (takes 4 cols on desktop) */}
          <div className="lg:col-span-4 bg-slate-900 text-slate-300 rounded-2xl border border-slate-800 p-6 shadow-md space-y-6">
            <TopicSelector 
              onSelectQuestion={handleSelectQuestion}
              selectedQuestion={selectedQuestion}
            />

            {/* Quick guide card */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 space-y-3">
              <h4 className="font-sans font-bold text-blue-400 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
                Làm thế nào để học hiệu quả?
              </h4>
              <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-decimal list-inside">
                <li>Chọn hoặc tạo câu hỏi, xem phân tích <strong>PEE Outlines</strong>.</li>
                <li>Lưu lại các từ vựng đắt giá vào <strong>Sổ tay thông minh</strong>.</li>
                <li>Mở tab <strong>Practice Arena</strong> để tự thu âm và nhận bài chấm thử.</li>
              </ul>
            </div>
          </div>

          {/* Right Column: Dynamic Workspace (takes 8 cols on desktop) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Custom Question/Topic Builder Banner */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 border-l-4 border-l-blue-600 animate-fadeIn">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h3 className="font-sans font-bold text-slate-800 text-sm">
                  Tạo ý tưởng & từ vựng theo chủ đề hoặc câu hỏi tự chọn
                </h3>
              </div>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const q = formData.get("customQuestion") as string;
                if (q && q.trim()) {
                  handleSelectQuestion(q.trim());
                  e.currentTarget.reset();
                }
              }} className="flex gap-2">
                <input
                  name="customQuestion"
                  type="text"
                  placeholder="Nhập chủ đề hoặc câu hỏi IELTS bất kỳ... (Ví dụ: 'Artificial Intelligence' hoặc 'Should historical sites be preserved?')"
                  className="flex-1 px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:bg-white text-slate-800 transition"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition shadow-xs shrink-0"
                >
                  Phân Tích
                </button>
              </form>
            </div>

            {/* Elegant Workspace Tabs */}
            <div className="flex border-b border-slate-200 gap-1.5 overflow-x-auto pb-px">
              <button
                onClick={() => setActiveTab("architect")}
                className={`py-3 px-5 text-sm font-bold border-b-2 transition duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === "architect"
                    ? "border-blue-600 text-blue-605 font-extrabold text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Idea Architect
              </button>
              
              <button
                onClick={() => setActiveTab("practice")}
                className={`py-3 px-5 text-sm font-bold border-b-2 transition duration-200 flex items-center gap-2 cursor-pointer ${
                  activeTab === "practice"
                    ? "border-blue-600 text-blue-605 font-extrabold text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                <Mic className="w-4 h-4" />
                Practice Arena
              </button>

              <button
                onClick={() => setActiveTab("notebook")}
                className={`py-3 px-5 text-sm font-bold border-b-2 transition duration-200 flex items-center gap-2 relative cursor-pointer ${
                  activeTab === "notebook"
                    ? "border-blue-600 text-blue-605 font-extrabold text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                <Bookmark className="w-4 h-4" />
                Vocab Notebook
                {savedVocab.length > 0 && (
                  <span className="absolute top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-sm font-mono">
                    {savedVocab.length}
                  </span>
                )}
              </button>
            </div>

            {/* Active Content Rendering */}
            <div className="transition-all duration-300">
              {activeTab === "architect" && (
                <div className="space-y-4">
                  {generationError && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-950 rounded-2xl text-xs space-y-2">
                      <div className="flex items-center gap-2 font-bold text-red-700">
                        <X className="w-4 h-4 text-red-650" />
                        Đã dừng do lỗi (Generation Stopped)
                      </div>
                      <p className="leading-relaxed">
                        Hệ thống đã thử nghiệm toàn bộ model trong chuỗi fallback nhưng đều gặp lỗi. Chi tiết mã lỗi: <code className="bg-red-100 px-1 py-0.5 rounded font-mono font-bold text-red-800">{generationError}</code>
                      </p>
                    </div>
                  )}
                  <IdeaViewer
                    data={ideasResponse}
                    loading={loadingIdeas}
                    savedVocab={savedVocab}
                    onToggleSaveVocab={handleToggleSaveVocab}
                    apiKey={apiKey}
                  />
                </div>
              )}

              {activeTab === "practice" && (
                <VoicePractice 
                  currentQuestion={selectedQuestion}
                  savedVocab={savedVocab}
                  onToggleSaveVocab={handleToggleSaveVocab}
                  apiKey={apiKey}
                  targetLevel={targetLevel}
                  model={selectedModel}
                />
              )}

              {activeTab === "notebook" && (
                <VocabNotebook
                  vocabList={savedVocab}
                  onRemoveVocab={handleRemoveVocab}
                  onUpdateStatus={handleUpdateVocabStatus}
                  ideasResponse={ideasResponse}
                />
              )}
            </div>

          </div>

        </main>
      </div>

      {/* Mandatory Key Landing Modal */}
      {showMandatoryModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="mx-auto bg-blue-50 text-blue-600 rounded-2xl p-4 w-fit border border-blue-100">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-sans font-black text-slate-900 tracking-tight">
                Chào mừng tới IELTS Speaking Assistant
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Để sử dụng các tính năng phân tích ý tưởng chuyên sâu và nhận phản hồi trực tiếp từ AI, vui lòng nhập API Key của bạn.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  1. Lấy API key miễn phí (Get API Key)
                </label>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs leading-relaxed text-slate-650">
                  Nhấn vào liên kết bên dưới để tạo API key miễn phí từ Google AI Studio:
                  <a 
                    href="https://aistudio.google.com/api-keys" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="block text-blue-600 hover:text-blue-750 font-bold underline mt-1.5 text-xs flex items-center gap-1"
                  >
                    Lấy API key tại đây để sử dụng app <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  2. Chọn Model AI mặc định
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {[
                    { id: "gemini-3-flash-preview", title: "Gemini 3.5 Flash (Nhanh)", desc: "Load ý tưởng nhanh" },
                    { id: "gemini-3-pro-preview", title: "Gemini 3.5 Pro (Sâu sắc)", desc: "Viết lại câu chuẩn xác" }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedModel(item.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition text-xs ${
                        selectedModel === item.id 
                          ? "bg-blue-50 border-blue-500 ring-2 ring-blue-500/25" 
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200"
                      }`}
                    >
                      <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                        {selectedModel === item.id && <Check className="w-3 h-3 text-blue-600 shrink-0" />}
                        {item.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="mandatory-key-input" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  3. Nhập API Key
                </label>
                <input
                  id="mandatory-key-input"
                  type="password"
                  value={tempKey}
                  onChange={(e) => setTempKey(e.target.value)}
                  placeholder="Dán API Key của bạn tại đây (AIZAsy...)"
                  className="w-full px-4 py-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:bg-white text-slate-850"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (tempKey.trim()) {
                    setApiKey(tempKey);
                    localStorage.setItem("user-gemini-api-key", tempKey);
                    localStorage.setItem("user-gemini-model", selectedModel);
                    setShowMandatoryModal(false);
                  } else {
                    alert("Vui lòng nhập API Key để tiếp tục.");
                  }
                }}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition text-center"
              >
                Bắt Đầu Sử Dụng App
              </button>
              <button
                onClick={() => {
                  setShowMandatoryModal(false);
                }}
                className="py-3 px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 font-bold text-xs rounded-xl cursor-pointer transition"
              >
                Bỏ qua
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
