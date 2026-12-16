export interface ScanWorkerRequest {
  id: number;
  width: number;
  height: number;
  full: ArrayBuffer;
  scale50: ArrayBuffer;
  scale25: ArrayBuffer;
  blur: ArrayBuffer;
}

export interface ScanWorkerResponse {
  id: number;
  fullDecoded: string | null;
  scale50Decoded: string | null;
  scale25Decoded: string | null;
  blurDecoded: string | null;
}
