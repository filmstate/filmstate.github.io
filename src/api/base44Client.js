import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';
import { API_BASE } from '@/lib/staticMode';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

// On Base44 the API sits on the same origin (serverUrl ''). On a static host it
// is reached at the published app's absolute origin instead.
export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: API_BASE,
  requiresAuth: false,
  appBaseUrl
});