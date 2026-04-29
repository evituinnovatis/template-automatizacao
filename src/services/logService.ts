/**
 * Utilitário de log para facilitar diagnóstico no console.
 * Use o filtro "[PDF-Automation]" nas DevTools para ver apenas logs da aplicação.
 */

const PREFIX = '[PDF-Automation]';

export const log = {
  info: (message: string, data?: unknown) => {
    if (data !== undefined) {
      console.log(`${PREFIX} [INFO] ${message}`, data);
    } else {
      console.log(`${PREFIX} [INFO] ${message}`);
    }
  },
  warn: (message: string, data?: unknown) => {
    if (data !== undefined) {
      console.warn(`${PREFIX} [WARN] ${message}`, data);
    } else {
      console.warn(`${PREFIX} [WARN] ${message}`);
    }
  },
  error: (message: string, error?: unknown) => {
    if (error !== undefined) {
      console.error(`${PREFIX} [ERROR] ${message}`, error);
    } else {
      console.error(`${PREFIX} [ERROR] ${message}`);
    }
  },
  debug: (message: string, data?: unknown) => {
    if (data !== undefined) {
      console.log(`${PREFIX} [DEBUG] ${message}`, data);
    } else {
      console.log(`${PREFIX} [DEBUG] ${message}`);
    }
  },
};
