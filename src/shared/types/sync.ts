export interface SyncStatus {
  lastSyncTimestamp: number | null;
  errorCount: number;
  lastError: string | null;
}
