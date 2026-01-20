
export interface Chunk {
  id: string;
  text: string;
  metadata: {
    source: string;
    page?: number;
    score?: number;
  };
  embedding?: number[];
}

export interface Document {
  id: string;
  name: string;
  content: string;
  type: string;
  timestamp: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Chunk[];
  timestamp: number;
}

export interface RAGState {
  documents: Document[];
  chunks: Chunk[];
  isIndexing: boolean;
  isSearching: boolean;
}
