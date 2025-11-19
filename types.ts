export interface WeatherState {
  loading: boolean;
  error: string | null;
  data: string | null;
  groundingChunks: GroundingChunk[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface SearchRequest {
  query: string;
  useLocation?: {
    latitude: number;
    longitude: number;
  };
}