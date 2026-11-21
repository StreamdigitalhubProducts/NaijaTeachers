import { useEffect, useState } from "react";
import { apiClient } from "./apiClient";

/** Rules the server enforces (GET /payments/config). Show these instead of hardcoding numbers in the UI. */
export type PlatformConfig = {
  provider: "paystack";
  testMode: boolean;
  sessionSharePercent: number;
  courseSharePercent: number;
  escrowHoldHours: number;
  courseRefundDays: number;
  courseRefundMaxProgress: number;
  minWithdrawal: number;
  minCoursePrice: number;
};

/** Subjects, classes and Nigerian states (GET /reference) used by forms and filters */
export type Reference = { subjects: string[]; grades: string[]; states: string[] };

const cache = new Map<string, Promise<any>>();
function once<T>(path: string): Promise<T> {
  if (!cache.has(path)) cache.set(path, apiClient<T>(path).catch(e => { cache.delete(path); throw e; }));
  return cache.get(path)!;
}

function useOnce<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  useEffect(() => { once<T>(path).then(setData).catch(() => undefined); }, [path]);
  return data;
}

export const usePlatformConfig = () => useOnce<PlatformConfig>("/payments/config");
export const useReference = () => useOnce<Reference>("/reference");
