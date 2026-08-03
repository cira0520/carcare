/** Domain entities — pure data, no framework deps */

export type Urgency = "LOW" | "MEDIUM" | "HIGH";
export type Difficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT";
export type DocumentSource = "PDF" | "MARKDOWN" | "TXT" | "CSV" | "MANUAL" | "WEB" | "JSON" | "OEM";

export type VehicleProfile = {
  id: string;
  userId: string;
  vin: string | null;
  make: string;
  model: string;
  year: number;
  engine: string | null;
  currentKm: number;
  fuel: string;
  transmission: string;
  country: string | null;
  serviceHistory: Array<{
    date: string;
    type: string;
    title: string;
    odometerKm: number | null;
  }>;
  dtcHistory: Array<{
    code: string | null;
    title: string;
    severity: string | null;
    status: string;
    detectedAt: string | null;
  }>;
};

export type RetrievedChunk = {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  content: string;
  score: number;
  sourceType: DocumentSource | string;
};

export type Citation = {
  documentId: string;
  documentTitle: string;
  chunkId: string;
  score: number;
  excerpt: string;
};

export type ChatAnswer = {
  markdown: string;
  confidence: number;
  citations: Citation[];
  model: string;
  locale: string;
  usedVehicleProfile: boolean;
};

export type ObdDtcView = {
  code: string;
  titleEn: string;
  titleSr: string | null;
  meaningEn: string;
  meaningSr: string | null;
  system: string | null;
  urgency: Urgency;
  symptoms: string[];
  causes: string[];
  diagnosticSteps?: Array<{ order: number; instruction: string }>;
  procedures: Array<{
    title: string;
    steps: string;
    difficulty: Difficulty;
    estimatedMinutes: number | null;
    estimatedCostMin: number | null;
    estimatedCostMax: number | null;
    currency: string;
    partNumbers?: Array<{ oemNumber: string; name: string }>;
  }>;
};

export type MaintenanceItem = {
  id: string;
  title: string;
  intervalKm: number | null;
  intervalMonths: number | null;
  description: string | null;
  language: string;
};

export type EmbeddingResult = {
  model: string;
  dimensions: number;
  vectors: number[][];
};
