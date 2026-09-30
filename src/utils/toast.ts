import type Feather from "@expo/vector-icons/Feather";

export type ToastInput = {
  key: string;
  message: string;
  icon?: keyof typeof Feather.glyphMap;
  /** Ação ao tocar no aviso. Sem ela, o toque apenas fecha. */
  onPress?: () => void;
};

export type Toast = ToastInput;

const DURATION_MS = 4000;

let current: Toast | null = null;
let timeout: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const emit = () => {
  for (const listener of listeners) listener();
};

const scheduleHide = () => {
  clearTimeout(timeout);
  timeout = setTimeout(hideToast, DURATION_MS);
};

export const showToast = (toast: ToastInput) => {
  const isSame = current?.key === toast.key && current.message === toast.message;
  current = toast;
  scheduleHide();
  if (!isSame) emit();
};

export const hideToast = () => {
  clearTimeout(timeout);
  if (current === null) return;
  current = null;
  emit();
};

export const subscribeToToast = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getToast = () => current;
