import React, { useState } from "react";
import { IELTS_CATEGORIES } from "../data";
import { TopicCategory, QuestionPreset } from "../types";
import { 
  Cpu, 
  GraduationCap, 
  Leaf, 
  Newspaper, 
  Globe, 
  Heart, 
  Search, 
  MessageSquare, 
  Sparkles, 
  ArrowRight,
  BookOpen
} from "lucide-react";

interface TopicSelectorProps {
  onSelectQuestion: (questionText: string, topicId?: string) => void;
  selectedQuestion: string;
}

export default function TopicSelector({ onSelectQuestion, selectedQuestion }: TopicSelectorProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("technology");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [customQuestion, setCustomQuestion] = useState<string>("");

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Cpu": return <Cpu className="w-5 h-5 text-blue-400" />;
      case "GraduationCap": return <GraduationCap className="w-5 h-5 text-blue-400" />;
      case "Leaf": return <Leaf className="w-5 h-5 text-blue-400" />;
      case "Newspaper": return <Newspaper className="w-5 h-5 text-blue-400" />;
      case "Globe": return <Globe className="w-5 h-5 text-blue-400" />;
      case "Heart": return <Heart className="w-5 h-5 text-blue-400" />;
      default: return <BookOpen className="w-5 h-5 text-blue-400" />;
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customQuestion.trim()) {
      onSelectQuestion(customQuestion.trim());
      setCustomQuestion("");
    }
  };

  const activeCategory = IELTS_CATEGORIES.find(c => c.id === selectedCategoryId) || IELTS_CATEGORIES[0];

  // Filter categories and questions by search term
  const filteredQuestions = activeCategory.questions.filter(q => 
    q.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div id="topic-selector" className="space-y-6">
      {/* Search and Custom Question Input */}
      <div className="bg-slate-850 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div>
          <h3 className="font-sans font-semibold text-slate-100 flex items-center gap-2 text-base">
            <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
            IELTS Speaking Assistant
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Nhập câu hỏi của riêng bạn hoặc chọn từ danh mục chủ đề chuẩn IELTS bên dưới.
          </p>
        </div>

        {/* Custom Question/Topic Form */}
        <form onSubmit={handleCustomSubmit} className="space-y-2">
          <label htmlFor="custom-input" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Nhập chủ đề hoặc câu hỏi (Topic or Question)
          </label>
          <div className="relative flex items-center">
            <input
              id="custom-input"
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="Ví dụ: 'Artificial Intelligence' hoặc 'Do you think...'"
              className="w-full pl-4 pr-24 py-2.5 text-sm bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 text-slate-100 placeholder-slate-500 transition"
            />
            <button
              type="submit"
              disabled={!customQuestion.trim()}
              className="absolute right-1.5 px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 disabled:bg-slate-800 text-white font-medium rounded-lg shadow-sm transition-all duration-200 flex items-center gap-1 cursor-pointer"
            >
              Analyze <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </form>

        {/* Search filter for presets */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-4 h-4 text-slate-500" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm câu hỏi chuẩn..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500/20 text-slate-100 placeholder-slate-500 transition"
          />
        </div>
      </div>

      {/* Topics Tabs Grid */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider px-1">
          IELTS Speaking Topics
        </span>
        <div className="grid grid-cols-2 gap-2">
          {IELTS_CATEGORIES.map((category) => {
            const isActive = category.id === selectedCategoryId;
            return (
              <button
                key={category.id}
                onClick={() => {
                  setSelectedCategoryId(category.id);
                  setSearchTerm("");
                }}
                className={`p-3 rounded-xl border text-left transition-all duration-300 flex flex-col justify-between ${
                  isActive
                    ? "bg-slate-800 border-l-4 border-l-blue-500 border-slate-700 shadow-sm"
                    : "bg-slate-900 hover:bg-slate-850 border-slate-800"
                }`}
              >
                <div className="p-1.5 bg-slate-800 rounded-lg w-fit mb-2">
                  {getCategoryIcon(category.iconName)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100 line-clamp-1">{category.name}</h4>
                  <span className="text-[10px] text-slate-400">{category.vietnameseName}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preset Questions List */}
      <div className="bg-slate-850 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div>
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
            Questions in {activeCategory.name}
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
            {activeCategory.description}
          </p>
        </div>

        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => {
              const isSelected = selectedQuestion === q.text;
              return (
                <button
                  key={q.id}
                  onClick={() => onSelectQuestion(q.text, activeCategory.id)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition duration-200 flex gap-2.5 items-start ${
                    isSelected
                      ? "bg-blue-600 text-white border-blue-600 font-medium shadow-sm"
                      : "bg-slate-800/40 hover:bg-slate-800 border-slate-800 text-slate-300"
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-60 mt-0.5">Q</span>
                  <p className="leading-relaxed line-clamp-3">{q.text}</p>
                </button>
              );
            })
          ) : (
            <div className="text-center py-6 text-slate-500 text-xs">
              Không tìm thấy câu hỏi phù hợp.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
