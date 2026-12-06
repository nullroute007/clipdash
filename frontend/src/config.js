// Local par: localhost server. Online (VPS) par: usi domain ka /api
export const API = import.meta.env.DEV
  ? "http://localhost:3001"
  : (import.meta.env.VITE_API_URL ?? "");