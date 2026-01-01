
export interface NewsItem {
  subject: string;
  origin: string;
  action: string;
  context: string;
}

export enum QuizStep {
  SUBJECT = 0,
  ORIGIN = 1,
  ACTION = 2,
  CONTEXT = 3
}

export interface Question {
  target: NewsItem;
  step: QuizStep;
  options: NewsOption[];
}

export interface NewsOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export enum GameStatus {
  STARTING = 'STARTING',
  PLAYING = 'PLAYING',
  ANSWERED = 'ANSWERED',
  FINISHED = 'FINISHED'
}
