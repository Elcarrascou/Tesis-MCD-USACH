import { supabase } from './supabase'

// ════════════════════════════════════════════════════════════
// Datos de mercado EN VIVO — Yahoo Finance vía Edge Function
// `yahoo-finance` (Supabase). El browser no puede llamar a
// Yahoo directo por CORS; la función actúa de proxy autenticado.
// ════════════════════════════════════════════════════════════

/**
 * Índices de referencia que monitorea el portal. ^GSPC = benchmark del portafolio (S&P 500,
 * vía ETF SPY en `performance`). Yahoo dejó de servir ^IPSA (404): Chile se sigue con el
 * ETF ECH (iShares MSCI Chile), el mismo proxy del backtesting.
 */
export const MARKET_INDICES = ['^GSPC', '^IXIC', '^DJI', 'ECH'] as const

export interface Quote {
  symbol: string
  name: string
  price: number | null
  previousClose: number | null
  change: number | null
  changePct: number | null
  currency: string
  exchange: string | null
  dayHigh: number | null
  dayLow: number | null
  volume: number | null
  marketTime: number | null
}

export interface HistoryPoint {
  time: number
  close: number
}

interface QuotesResponse {
  quotes: Quote[]
  errors?: Record<string, string>
  fetchedAt: number
}

interface HistoryResponse {
  symbol: string
  currency: string
  range: string
  interval: string
  points: HistoryPoint[]
}

// ── Inferencia en vivo (action: predict) ─────────────────────
export interface TechFeatures {
  price: number
  sma20: number
  sma50: number
  rsi14: number
  volAnnualPct: number
  volRecentPct: number
  momentum20Pct: number
  maxDrawdownPct: number
  days: number
}

export interface XgboostResult {
  signal: 'buy' | 'sell' | 'hold'
  confidence: number
  score: number
  prob: number
  stumps: { name: string; value: number }[]
}

export interface RandomForestResult {
  risk: 'bajo' | 'medio' | 'alto'
  confidence: number
  votes: Record<'bajo' | 'medio' | 'alto', number>
  trees: { name: string; vote: 'bajo' | 'medio' | 'alto' }[]
}

export interface PredictResponse {
  quote: Quote
  features: TechFeatures
  xgboost: XgboostResult
  randomForest: RandomForestResult
  series: HistoryPoint[]
  generatedAt: number
}

// ── Modelos entrenados REALES (backend Python/FastAPI) ───────
// El backend expone GET /predict/{symbol} con las 4 predicciones reales
// (LSTM precio, XGBoost señal, Prophet tendencia, Random Forest riesgo).
// URL pública en VITE_API_URL (Railway). Si no está seteada o falla, la UI
// degrada al panel demo sin romperse.
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export interface BackendPrediction {
  model: 'lstm' | 'xgboost' | 'prophet' | 'random_forest'
  symbol: string
  prediction_type: 'price' | 'signal' | 'trend' | 'risk'
  predicted_value: number | null
  signal: string | null
  confidence: number | null
  horizon_days: number | null
}

export interface BackendPredictResponse {
  symbol: string
  in_universe: boolean
  predictions: BackendPrediction[]
  errors: Record<string, string>
}

/** ¿Hay backend real configurado? (controla si se intenta el fetch). */
export const hasBackend = (): boolean => API_URL.length > 0

/**
 * Predicciones de los 4 modelos entrenados de la tesis (backend FastAPI).
 * Inferencia on-demand sobre 2y de históricos Yahoo. Lectura (no escribe).
 */
export async function getBackendPredictions(symbol: string): Promise<BackendPredictResponse> {
  if (!API_URL) throw new Error('VITE_API_URL no configurada')
  const res = await fetch(`${API_URL}/predict/${encodeURIComponent(symbol)}`)
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(body?.detail ?? `Backend respondió ${res.status}`)
  }
  return res.json() as Promise<BackendPredictResponse>
}

/** Cotizaciones en vivo para una lista de símbolos (acciones e índices `^GSPC`, `^DJI`…). */
export async function getQuotes(symbols: string[]): Promise<QuotesResponse> {
  const { data, error } = await supabase.functions.invoke<QuotesResponse>('yahoo-finance', {
    body: { action: 'quotes', symbols },
  })
  if (error) throw error
  if (!data) throw new Error('Sin respuesta de yahoo-finance')
  return data
}

/** Serie histórica de cierres para un símbolo (para gráficos). */
export async function getHistory(symbol: string, range = '3mo', interval = '1d'): Promise<HistoryResponse> {
  const { data, error } = await supabase.functions.invoke<HistoryResponse>('yahoo-finance', {
    body: { action: 'history', symbol, range, interval },
  })
  if (error) throw error
  if (!data) throw new Error('Sin respuesta de yahoo-finance')
  return data
}

/**
 * Inferencia en vivo para un símbolo: features técnicos (6m de históricos
 * Yahoo) + XGBoost (señal) y Random Forest (riesgo). Aproximación demo
 * de los modelos de la tesis — los reales corren en Python/FastAPI.
 */
export async function analyzeSymbol(symbol: string): Promise<PredictResponse> {
  const { data, error } = await supabase.functions.invoke<PredictResponse>('yahoo-finance', {
    body: { action: 'predict', symbol },
  })
  if (error) {
    // FunctionsHttpError trae el body con el mensaje real (símbolo inválido, sin datos…)
    const ctx = (error as { context?: Response }).context
    if (ctx) {
      const body = await ctx.json().catch(() => null)
      if (body?.error) throw new Error(body.error)
    }
    throw error
  }
  if (!data) throw new Error('Sin respuesta de yahoo-finance')
  return data
}
