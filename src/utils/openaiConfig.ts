/**
 * Single source of truth for the OpenAI API key across the application.
 */
const OPENAI_STORAGE_KEY = 'openai_api_key';
const LEGACY_STORAGE_KEY = 'naac_openai_api_key';

function isGeminiKey(key: string): boolean {
  return key.startsWith('AIza') || key.startsWith('AQ.');
}

export function getOpenAiApiKey(): string {
  const creditsKey = ((import.meta as any).env?.VITE_CREDITS_API_KEY as string | undefined)?.trim() || '';
  if (creditsKey && !isGeminiKey(creditsKey)) return creditsKey;

  const envKey = ((import.meta as any).env?.VITE_OPENAI_API_KEY as string | undefined)?.trim() || '';
  if (envKey && !isGeminiKey(envKey)) return envKey;

  try {
    const primary = localStorage.getItem(OPENAI_STORAGE_KEY)?.trim();
    if (primary) return primary;

    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY)?.trim();
    if (legacy) {
      localStorage.setItem(OPENAI_STORAGE_KEY, legacy);
      return legacy;
    }
  } catch {
    // ignore storage errors
  }
  return '';
}

export function setOpenAiApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(OPENAI_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(OPENAI_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function getGeminiApiKey(): string {
  const creditsKey = ((import.meta as any).env?.VITE_CREDITS_API_KEY as string | undefined)?.trim() || '';
  if (isGeminiKey(creditsKey)) return creditsKey;

  const envKey = ((import.meta as any).env?.VITE_GEMINI_API_KEY as string | undefined)?.trim() || '';
  if (envKey) return envKey;

  const openAiEnvKey = ((import.meta as any).env?.VITE_OPENAI_API_KEY as string | undefined)?.trim() || '';
  if (isGeminiKey(openAiEnvKey)) return openAiEnvKey;

  try {
    const primary = localStorage.getItem('gemini_api_key')?.trim();
    if (primary) return primary;

    const legacy = localStorage.getItem('naac_gemini_api_key')?.trim();
    if (legacy) {
      localStorage.setItem('gemini_api_key', legacy);
      return legacy;
    }
  } catch {
    // ignore storage errors
  }
  return '';
}
