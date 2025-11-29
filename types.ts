export interface Chunk {
  phrase: string;
  definition: string;
  exampleSentence: string;
  usageContext: string;
}

export interface TranslationSource {
  id: string;
  topic: string;
  englishOriginal: string;
  chineseSource: string;
  difficulty: string;
}

export interface TranslationFeedback {
  score: number;
  generalComment: string;
  corrections: {
    segment: string;
    correction: string;
    reason: string;
  }[];
  improvedVersion: string;
}

export enum AppView {
  CHUNKS = 'CHUNKS',
  TRANSLATION = 'TRANSLATION',
}