export interface LanguageContent {
  en: string;
  vi: string;
}

export interface Idea {
  title: string;
  point: LanguageContent;
  explanation: LanguageContent;
  example: LanguageContent;
}

export interface VocabItem {
  phrase: string;
  ipa?: string;
  definition: LanguageContent;
  example: string;
  id?: string; // unique key for saved notebook
  savedAt?: string;
  status?: "learning" | "mastered";
}

export interface IdeaBankResponse {
  question: string;
  ideas: Idea[];
  vocabulary: VocabItem[];
  fluencyTip: LanguageContent;
  source?: string;
}

export interface Correction {
  original: string;
  improved: string;
  reason: string;
}

export interface IELTSCriteriaScore {
  score: string; // e.g. 'B1' | 'B2' | 'C1'
  feedback: string; // brief feedback in Vietnamese
}

export interface IELTSCriteriaBreakdown {
  fluency: IELTSCriteriaScore;
  lexical: IELTSCriteriaScore;
  grammar: IELTSCriteriaScore;
  pronunciation: IELTSCriteriaScore;
}

export interface EvaluationResponse {
  score: string; // 'B1' | 'B1+' | 'B2' | 'C1'
  strengths: string[];
  weaknesses: string[];
  polishedVersion: string;
  corrections: Correction[];
  suggestedVocab?: VocabItem[];
  criteriaScores?: IELTSCriteriaBreakdown;
  source?: string;
  transcript?: string;
}

export interface QuestionPreset {
  id: string;
  text: string;
}

export interface TopicCategory {
  id: string;
  name: string;
  vietnameseName: string;
  iconName: string;
  description: string;
  questions: QuestionPreset[];
}
