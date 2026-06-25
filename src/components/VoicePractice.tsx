import React, { useState, useRef, useEffect } from "react";
import { VocabItem, EvaluationResponse } from "../types";
import { 
  Mic, 
  Square, 
  RotateCcw, 
  Sparkles, 
  Play, 
  Volume2, 
  VolumeX,
  Award, 
  Check, 
  HelpCircle, 
  MessageSquare,
  AlertCircle,
  TrendingUp,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Info
} from "lucide-react";

const getPercentage = (score?: string) => {
  if (!score) return 0;
  const clean = score.toUpperCase().trim();
  if (clean.includes("C2")) return 100;
  if (clean.includes("C1")) return 85;
  if (clean.includes("B2")) return 70;
  if (clean.includes("B1+")) return 55;
  if (clean.includes("B1")) return 40;
  return 25;
};

const getScoreColor = (score?: string) => {
  if (!score) return "bg-slate-400";
  const clean = score.toUpperCase().trim();
  if (clean.includes("C1") || clean.includes("C2")) return "bg-emerald-600";
  if (clean.includes("B2")) return "bg-blue-600";
  return "bg-amber-500";
};

interface VoicePracticeProps {
  currentQuestion: string;
  savedVocab: VocabItem[];
  onToggleSaveVocab: (item: VocabItem) => void;
  apiKey?: string;
  targetLevel?: "intermediate" | "advanced";
  model?: string;
}

export default function VoicePractice({ currentQuestion, savedVocab, onToggleSaveVocab, apiKey, targetLevel, model }: VoicePracticeProps) {
  const [recording, setRecording] = useState<boolean>(false);
  const [speakingTime, setSpeakingTime] = useState<number>(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [loadingFeedback, setLoadingFeedback] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<EvaluationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [playingPolishedText, setPlayingPolishedText] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize Speech Recognition on Mount
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setTranscript((prev) => prev + finalTranscript);
        }
      };

      rec.onerror = (err: any) => {
        console.warn("Speech Recognition Error:", err.error);
        if (err.error === "not-allowed") {
          setErrorMsg("Microphone permission is required for Speech-to-Text transcription.");
        }
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Timer effect for speaking duration
  useEffect(() => {
    let interval: any = null;
    if (recording) {
      setSpeakingTime(0);
      interval = setInterval(() => {
        setSpeakingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [recording]);

  // Audio Canvas Waveform simulation
  const startCanvasWaveform = (stream: MediaStream) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        if (!recording) return;
        animationFrameRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        ctx.fillStyle = "#FAF9F5";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;
          ctx.fillStyle = `rgba(37, 99, 235, ${0.4 + (barHeight / canvas.height)})`; // Blue theme
          ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
          x += barWidth;
        }
      };

      draw();
    } catch (e) {
      // Fallback simple static sine wave simulation if WebAudio fails (e.g. iframe constraints)
      let phase = 0;
      const drawMock = () => {
        if (!recording) return;
        animationFrameRef.current = requestAnimationFrame(drawMock);
        ctx.fillStyle = "#slate-50";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        for (let x = 0; x < canvas.width; x++) {
          const y = (canvas.height / 2) + Math.sin(x * 0.05 + phase) * 15;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 2;
        ctx.stroke();
        phase += 0.15;
      };
      drawMock();
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setAudioUrl(null);
    setAudioBlob(null);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const recordedBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        const url = URL.createObjectURL(recordedBlob);
        setAudioUrl(url);
        setAudioBlob(recordedBlob);

        // Stop stream tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }
      };

      setRecording(true);
      mediaRecorder.start();

      // Start live transcription if available
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }

      // Start visualizer
      setTimeout(() => startCanvasWaveform(stream), 100);

    } catch (err: any) {
      console.error("Failed to access microphone:", err);
      setErrorMsg("Không thể truy cập Microphone. Hãy cấp quyền truy cập để có thể thu âm giọng nói.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
    }

    setRecording(false);
  };

  const resetRecording = () => {
    stopRecording();
    setAudioUrl(null);
    setAudioBlob(null);
    setTranscript("");
    setFeedback(null);
    setErrorMsg(null);
  };

  const convertBlobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        resolve(base64data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const fetchAIFeedback = async () => {
    if (!transcript.trim() && !audioBlob) {
      setErrorMsg("Vui lòng ghi âm hoặc nhập văn bản câu trả lời của bạn trước khi nhận đánh giá.");
      return;
    }

    setLoadingFeedback(true);
    setFeedback(null);
    setErrorMsg(null);

    try {
      let audioBase64 = "";
      let mimeType = "";

      if (audioBlob) {
        audioBase64 = await convertBlobToBase64(audioBlob);
        mimeType = audioBlob.type;
      }

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (apiKey) {
        headers["x-gemini-api-key"] = apiKey;
      }

      const requestBody: Record<string, any> = {
        question: currentQuestion,
        targetLevel: targetLevel || "intermediate",
        model: model || "gemini-3-flash-preview"
      };

      if (audioBase64) {
        requestBody.audio = audioBase64;
        requestBody.mimeType = mimeType;
      } else {
        requestBody.userTranscript = transcript;
      }

      const response = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers,
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || errorData.error || "Failed to retrieve feedback");
      }

      const data = await response.json();
      setFeedback(data);
      if (data.transcript) {
        setTranscript(data.transcript);
      }
    } catch (err: any) {
      console.error("Feedback Retrieval Failed:", err);
      setErrorMsg(`Đã dừng do lỗi: ${err.message || "RESOURCE_EXHAUSTED"}`);
    } finally {
      setLoadingFeedback(false);
    }
  };

  const speakPolished = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      if (playingPolishedText === text) {
        setPlayingPolishedText(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      utterance.onend = () => setPlayingPolishedText(null);
      utterance.onerror = () => setPlayingPolishedText(null);

      setPlayingPolishedText(text);
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Browser speech synthesis is not supported.");
    }
  };

  const isVocabSaved = (phrase: string) => {
    return savedVocab.some(v => v.phrase.toLowerCase() === phrase.toLowerCase());
  };

  return (
    <div id="voice-practice-component" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-sans font-bold text-slate-900 text-base flex items-center gap-2">
            <Mic className="w-5 h-5 text-blue-600 animate-pulse" />
            IELTS Speaking Practice Arena
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Luyện nói trực tiếp, tự động chuyển âm thanh thành văn bản và nhận phân tích trình độ B1-B2 từ AI.
          </p>
        </div>
      </div>

      {/* Recording Control Desk */}
      <div className="bg-slate-55 border border-slate-200/60 rounded-xl p-5 space-y-4">
        {/* Visualizer Canvas */}
        <div className="relative h-20 bg-slate-100 border border-slate-200/40 rounded-xl overflow-hidden flex items-center justify-center">
          <canvas 
            ref={canvasRef} 
            width={400} 
            height={80} 
            className="w-full h-full block"
          />
          {!recording && !audioUrl && (
            <span className="absolute text-xs text-slate-400 font-mono">
              Microphone idle. Press Start to Speak.
            </span>
          )}
          {recording && (
            <div className="absolute top-2 right-3 flex items-center gap-1.5 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">
              ● REC
            </div>
          )}
        </div>

        {/* Speaking Duration Guideline & Progress Bar */}
        {(recording || speakingTime > 0) && (
          <div className="space-y-1.5 pt-1 border-t border-slate-100 animate-fadeIn">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-500">Speaking Duration (Thời gian nói):</span>
              <span className="font-mono font-bold text-slate-850">
                {speakingTime}s / 60s
              </span>
            </div>
            
            {/* Visual Progress Bar */}
            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden relative">
              <div className="absolute left-[50%] w-[33.3%] top-0 bottom-0 bg-emerald-100/50 border-l border-r border-emerald-300 pointer-events-none" />
              <div 
                className={`h-full transition-all duration-350 ${
                  speakingTime < 30 
                    ? "bg-blue-500" 
                    : speakingTime <= 50 
                      ? "bg-emerald-500" 
                      : "bg-red-500"
                }`}
                style={{ width: `${Math.min((speakingTime / 60) * 100, 100)}%` }}
              />
            </div>
            
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>0s</span>
              <span className={speakingTime >= 30 && speakingTime <= 50 ? "text-emerald-600 font-extrabold" : "text-emerald-500"}>
                30s - 50s (Độ dài lý tưởng)
              </span>
              <span>60s</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {!recording ? (
            <button
              onClick={startRecording}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Mic className="w-4 h-4" /> Start Speaking (Nói ngay)
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Square className="w-4 h-4" /> Stop & Transcribe
            </button>
          )}

          {audioUrl && (
            <div className="flex items-center gap-2">
              <audio src={audioUrl} controls className="h-9 max-w-full rounded-lg" />
              <button
                onClick={resetRecording}
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl border border-slate-200 transition cursor-pointer"
                title="Reset Answer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 text-red-800 rounded-xl text-xs flex gap-2 items-center">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}
      </div>

      {/* Speaking Transcript Area */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="transcript-area" className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Speech-to-Text Transcript (Bản gỡ băng giọng nói)
          </label>
          {speechSupported && (
            <span className="text-[10px] bg-blue-50 text-blue-800 font-mono px-2 py-0.5 rounded font-bold">
              Live Dictation Available
            </span>
          )}
        </div>

        <textarea
          id="transcript-area"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Giọng nói của bạn sau khi thu âm sẽ tự động hiển thị ở đây. Bạn cũng có thể chỉnh sửa thủ công hoặc tự gõ câu trả lời của mình tại đây để kiểm tra..."
          rows={4}
          className="w-full p-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-slate-800 placeholder-slate-450 font-sans leading-relaxed"
        />

        <div className="flex justify-end pt-1">
          <button
            onClick={fetchAIFeedback}
            disabled={loadingFeedback || !transcript.trim()}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md disabled:bg-slate-300 transition-all duration-300 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-blue-400" />
            {loadingFeedback ? "Analyzing speech..." : "Get B1-B2 AI Feedback"}
          </button>
        </div>
      </div>

      {/* AI Feedback Screen */}
      {loadingFeedback && (
        <div className="p-10 border border-slate-200 rounded-2xl text-center space-y-3 bg-slate-100/55 animate-pulse">
          <TrendingUp className="w-8 h-8 text-blue-600 mx-auto animate-bounce" />
          <h4 className="font-sans font-bold text-slate-900 text-sm">Evaluating against IELTS B1-B2 parameters...</h4>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Hệ thống AI đang chấm điểm dựa trên độ trôi chảy (Fluency), vốn từ vựng (Vocabulary) và cấu trúc câu (Grammar).
          </p>
        </div>
      )}

      {feedback && (
        <div id="ai-evaluation-feedback" className="border border-slate-200 rounded-2xl p-5 space-y-5 bg-slate-50/50">
          {/* Estimated score header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono uppercase font-bold tracking-wider text-slate-450">Estimated Band Range</span>
              <h4 className="text-slate-900 font-sans font-bold text-sm">Chẩn đoán cấp độ IELTS Speaking</h4>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 rounded-xl text-white">
              <Award className="w-5 h-5 text-blue-200" />
              <span className="font-sans font-extrabold text-base tracking-tight">{feedback.score}</span>
            </div>
          </div>

          {/* Detailed Criteria Scores */}
          {feedback.criteriaScores && (
            <div className="space-y-3 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs animate-fadeIn">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                📊 IELTS Criteria Evaluation (Phân tích theo tiêu chí chấm thi)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: "fluency", title: "Fluency & Coherence", desc: "Độ trôi chảy & mạch lạc", obj: feedback.criteriaScores.fluency },
                  { key: "lexical", title: "Lexical Resource", desc: "Vốn từ vựng sử dụng", obj: feedback.criteriaScores.lexical },
                  { key: "grammar", title: "Grammar Range & Accuracy", desc: "Độ đa dạng & chính xác ngữ pháp", obj: feedback.criteriaScores.grammar },
                  { key: "pronunciation", title: "Pronunciation", desc: "Phát âm & Ngữ điệu nói", obj: feedback.criteriaScores.pronunciation }
                ].map((item) => {
                  const pct = getPercentage(item.obj?.score);
                  const colorClass = getScoreColor(item.obj?.score);
                  return (
                    <div key={item.key} className="space-y-2 border border-slate-100 rounded-xl p-3.5 bg-slate-50/30">
                      <div className="flex justify-between items-center">
                        <div>
                          <h5 className="text-xs font-extrabold text-slate-800 leading-none">{item.title}</h5>
                          <span className="text-[10px] text-slate-400 block mt-1">{item.desc}</span>
                        </div>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-blue-50 text-blue-755 font-mono text-blue-700">
                          Band {item.obj?.score}
                        </span>
                      </div>
                      
                      {/* Metric bar */}
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${colorClass} transition-all duration-500`} style={{ width: `${pct}%` }} />
                      </div>

                      <p className="text-[11px] text-slate-600 leading-relaxed italic">
                        {item.obj?.feedback}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block">
                ✓ Strengths (Điểm tốt)
              </span>
              <ul className="space-y-1.5">
                {feedback.strengths.map((str, idx) => (
                  <li key={idx} className="text-xs text-slate-700 flex gap-2 items-start">
                    <span className="text-blue-600 mt-0.5 font-bold">✓</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-2">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">
                ⚠ Improvements (Cần nâng cấp)
              </span>
              <ul className="space-y-1.5">
                {feedback.weaknesses.map((weak, idx) => (
                  <li key={idx} className="text-xs text-slate-700 flex gap-2 items-start">
                    <span className="text-amber-600 mt-0.5 font-bold">⚠</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Polished B1-B2 Model Version */}
          {feedback.polishedVersion && (
            <div className="bg-blue-50/40 border border-blue-200/55 rounded-xl p-4.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  Polished B1-B2 Natural Model (Bản nói nâng cấp tự nhiên)
                </span>
                <button
                  onClick={() => speakPolished(feedback.polishedVersion)}
                  className="p-1.5 bg-white hover:bg-blue-100 text-blue-800 rounded-lg border border-blue-200/60 shadow-xs transition cursor-pointer"
                  title="Play native speaker sample audio"
                >
                  {playingPolishedText === feedback.polishedVersion ? (
                    <VolumeX className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <p className="text-xs font-medium text-slate-800 leading-relaxed bg-white/70 p-3.5 rounded-lg border border-blue-200/20">
                "{feedback.polishedVersion}"
              </p>
            </div>
          )}

          {/* Suggested Vocabulary Section */}
          {feedback.suggestedVocab && feedback.suggestedVocab.length > 0 && (
            <div className="bg-slate-100 rounded-2xl p-5 border border-slate-200 space-y-4">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center">
                <span className="mr-2">🔑</span> Suggested Vocabulary (Từ vựng gợi ý nâng điểm)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {feedback.suggestedVocab.map((vocab, index) => {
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
                            className={`p-1.5 rounded-lg border transition cursor-pointer ${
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
                          <p className="text-xs text-slate-750 font-semibold leading-relaxed">
                            {vocab.definition.en}
                          </p>
                          <p className="text-[11px] text-slate-500 italic">
                            {vocab.definition.vi}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Example:</span>
                          <button
                            onClick={() => speakPolished(vocab.example)}
                            className="p-0.5 text-slate-400 hover:text-blue-600 cursor-pointer"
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

          {/* Concrete grammar/vocab corrections table */}
          {feedback.corrections && feedback.corrections.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block px-1">
                ✏ Grammatical & Word Choice Improvements
              </span>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-xs text-left text-slate-700">
                  <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5">Original</th>
                      <th className="px-4 py-2.5 text-blue-800">B1-B2 Alternative</th>
                      <th className="px-4 py-2.5">Coach Reason (Lý do)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {feedback.corrections.map((corr, idx) => (
                      <tr key={idx} className="hover:bg-slate-55">
                        <td className="px-4 py-3 font-mono text-red-700 bg-red-50/10 line-through max-w-[150px] truncate-none whitespace-pre-wrap">
                          {corr.original}
                        </td>
                        <td className="px-4 py-3 font-medium text-blue-800 bg-blue-50/10 whitespace-pre-wrap">
                          {corr.improved}
                        </td>
                        <td className="px-4 py-3 text-slate-500 italic whitespace-pre-wrap">
                          {corr.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
