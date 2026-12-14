"use client";

import { useSyncExternalStore } from "react";
import { workloads, type Workload } from "./workloads";

const STORAGE_KEY = "nixora-workloads";
const DELETED_IDS_KEY = "nixora-deleted-workload-ids";

let cachedWorkloads: Workload[] = workloads;
let hasLoadedFromStorage = false;

const listeners = new Set<() => void>();

function getDeletedIds(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(DELETED_IDS_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];

    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function loadWorkloads(): Workload[] {
  if (typeof window === "undefined") {
    return workloads;
  }

  if (!hasLoadedFromStorage) {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = stored ? JSON.parse(stored) : [];

      const savedWorkloads = Array.isArray(parsed)
        ? (parsed as Workload[])
        : [];

      const deletedIds = getDeletedIds();

      cachedWorkloads = [
        ...workloads.map((defaultWorkload) => {
          const savedWorkload = savedWorkloads.find(
            (item) => item.id === defaultWorkload.id,
          );

          return savedWorkload
            ? { ...defaultWorkload, ...savedWorkload }
            : defaultWorkload;
        }),

        ...savedWorkloads.filter(
          (savedWorkload) =>
            !workloads.some(
              (defaultWorkload) => defaultWorkload.id === savedWorkload.id,
            ),
        ),
      ].filter((workload) => !deletedIds.includes(workload.id));
    } catch {
      cachedWorkloads = workloads.filter(
        (workload) => !getDeletedIds().includes(workload.id),
      );
    }

    hasLoadedFromStorage = true;
  }

  return cachedWorkloads;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  function handleStorageChange(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === DELETED_IDS_KEY) {
      hasLoadedFromStorage = false;
      loadWorkloads();
      notifyListeners();
    }
  }

  window.addEventListener("storage", handleStorageChange);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorageChange);
  };
}

function getServerSnapshot() {
  return workloads;
}

export function useWorkloads() {
  return useSyncExternalStore(subscribe, loadWorkloads, getServerSnapshot);
}

export function updateWorkloads(updated: Workload[]) {
  cachedWorkloads = updated;
  hasLoadedFromStorage = true;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Keep the in-memory update if browser storage is unavailable.
  }

  notifyListeners();
}

export function archiveWorkload(id: string, reason?: string) {
  const current = loadWorkloads();

  const updated = current.map((workload) =>
    workload.id === id
      ? {
          ...workload,
          status: "Archived" as const,
          archiveReason: reason?.trim() || undefined,
          archivedAt: new Date().toISOString(),
        }
      : workload,
  );

  updateWorkloads(updated);
}

export function deleteWorkload(id: string): boolean {
  const current = loadWorkloads();

  const workload = current.find((item) => item.id === id);

  if (!workload || workload.status === "Archived") {
    return false;
  }

  const hasRetainedHistory =
    workload.hasRetainedDeploymentHistory !== false ||
    workload.hasRetainedSourceHistory !== false;

  if (hasRetainedHistory) {
    return false;
  }

  const updated = current.filter((item) => item.id !== id);

  try {
    const deletedIds = getDeletedIds();

    if (!deletedIds.includes(id)) {
      localStorage.setItem(
        DELETED_IDS_KEY,
        JSON.stringify([...deletedIds, id]),
      );
    }
  } catch {
    return false;
  }

  updateWorkloads(updated);

  return true;
}
