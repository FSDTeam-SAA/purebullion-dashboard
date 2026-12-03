"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/services/apiClient";

export interface MarketIndex {
  symbol: string;
  label: string;
  isProxy?: boolean;
  indexSymbol?: string;
  name?: string;
  price: number;
  open?: number;
  high?: number;
  low?: number;
  change: number;
  percentChange: number;
  previousClose: number;
  volume?: number;
  isMarketOpen?: boolean;
  timestamp?: number;
}

async function getIndices(): Promise<MarketIndex[]> {
  const { data } = await apiClient.get<{ data: MarketIndex[] }>("/market-data/indices");
  return data.data ?? [];
}

export const useIndices = () =>
  useQuery({ queryKey: ["market-data", "indices"], queryFn: getIndices, refetchInterval: 60_000 });
