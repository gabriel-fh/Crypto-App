import axios from "axios";

const BASE_URL = "https://api.coingecko.com/api/v3";
const API_KEY = process.env.EXPO_PUBLIC_CG_API_KEY;

export const CURRENCY = "brl";

if (__DEV__ && !API_KEY) {
  console.warn("[CoinGecko] EXPO_PUBLIC_CG_API_KEY não definida");
}

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: API_KEY ? { "x-cg-demo-api-key": API_KEY } : {},
});
