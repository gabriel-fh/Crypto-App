import type Feather from "@expo/vector-icons/Feather";

export type ToastTrend = "up" | "down";

export type ToastInput = {
  key: string;
  message: string;
  icon?: keyof typeof Feather.glyphMap;
  /** Imagem à esquerda, no lugar do ícone: a moeda a que o aviso se refere. */
  image?: string;
  /** Pinta a seta de variação à direita. */
  trend?: ToastTrend;
};

export type Toast = ToastInput;

const DURATION_MS = 4000;

// Teto de avisos simultâneos. O excedente espera na fila e entra quando um slot vaga,
// para que uma rajada de disparos não cubra a tela nem descarte aviso nenhum.
const MAX_VISIBLE = 3;

let visible: Toast[] = [];
let queued: Toast[] = [];
const timeouts = new Map<string, ReturnType<typeof setTimeout>>();
const listeners = new Set<() => void>();

const emit = () => {
  for (const listener of listeners) listener();
};

const scheduleHide = (key: string) => {
  clearTimeout(timeouts.get(key));
  timeouts.set(
    key,
    setTimeout(() => hideToast(key), DURATION_MS),
  );
};

const show = (toast: Toast) => {
  visible = [toast, ...visible];
  scheduleHide(toast.key);
};

export const showToast = (toast: ToastInput) => {
  if (visible.some(({ key }) => key === toast.key)) {
    visible = visible.map((current) => (current.key === toast.key ? toast : current));
    scheduleHide(toast.key);
    emit();
    return;
  }

  queued = queued.filter(({ key }) => key !== toast.key);

  if (visible.length < MAX_VISIBLE) show(toast);
  else queued = [...queued, toast];

  emit();
};

export const hideToast = (key: string) => {
  clearTimeout(timeouts.get(key));
  timeouts.delete(key);

  const wasVisible = visible.some((toast) => toast.key === key);
  visible = visible.filter((toast) => toast.key !== key);
  queued = queued.filter((toast) => toast.key !== key);

  if (wasVisible && queued.length > 0) {
    const [next, ...rest] = queued;
    queued = rest;
    show(next);
  }

  emit();
};

export const subscribeToToast = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getToasts = () => visible;
