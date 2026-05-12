/**
 * WebSocket client with reconnect + auth.
 * Use: const ws = createWS('/ws/bookings/{id}', { onMessage });
 * Backend expects ?token=<access_token> query param OR Authorization header (web fallback uses query).
 */
import { AppState, AppStateStatus } from 'react-native';
import { authStorage } from './auth-storage';

const BASE = (process.env.EXPO_PUBLIC_BACKEND_URL || '').replace(/\/$/, '').replace(/^http/, 'ws');

export interface WSHandle {
  close: () => void;
  send: (data: any) => void;
  readyState: () => number;
}

export interface WSOptions {
  onMessage?: (msg: any) => void;
  onOpen?: () => void;
  onClose?: (ev: CloseEvent) => void;
  onError?: (err: any) => void;
  reconnectIntervalMs?: number;
  maxReconnectAttempts?: number;
  backgroundClose?: boolean;
}

export function createWS(path: string, opts: WSOptions = {}): WSHandle {
  const {
    onMessage,
    onOpen,
    onClose,
    onError,
    reconnectIntervalMs = 3000,
    maxReconnectAttempts = 8,
    backgroundClose = true,
  } = opts;
  let ws: WebSocket | null = null;
  let attempts = 0;
  let manuallyClosed = false;
  let appStateSub: any = null;

  const connect = async () => {
    const token = await authStorage.getAccessToken();
    const url = `${BASE}${path}${path.includes('?') ? '&' : '?'}token=${encodeURIComponent(token || '')}`;
    try {
      ws = new WebSocket(url);
      ws.onopen = () => {
        attempts = 0;
        onOpen?.();
      };
      ws.onmessage = (ev) => {
        try {
          const data = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
          onMessage?.(data);
        } catch {
          onMessage?.(ev.data);
        }
      };
      ws.onerror = (e) => onError?.(e);
      ws.onclose = (ev) => {
        onClose?.(ev as CloseEvent);
        if (!manuallyClosed && attempts < maxReconnectAttempts) {
          attempts += 1;
          setTimeout(connect, reconnectIntervalMs * Math.min(attempts, 5));
        }
      };
    } catch (e) {
      onError?.(e);
    }
  };

  connect();

  if (backgroundClose) {
    const handler = (state: AppStateStatus) => {
      if (state === 'background' && ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      } else if (state === 'active' && !manuallyClosed && (!ws || ws.readyState === WebSocket.CLOSED)) {
        connect();
      }
    };
    appStateSub = AppState.addEventListener('change', handler);
  }

  return {
    close: () => {
      manuallyClosed = true;
      appStateSub?.remove?.();
      ws?.close();
    },
    send: (data: any) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(typeof data === 'string' ? data : JSON.stringify(data));
      }
    },
    readyState: () => ws?.readyState ?? WebSocket.CLOSED,
  };
}
