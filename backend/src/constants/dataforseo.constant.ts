export const DATAFORSEO_PATHS = {
  GOOGLE_ORGANIC_LIVE_ADVANCED: '/v3/serp/google/organic/live/advanced',
} as const;

export const DATAFORSEO_SUCCESS_CODE = 20000;

// Free sandbox host — use for all development API calls 
export const DATAFORSEO_SANDBOX_BASE_URL = 'https://sandbox.dataforseo.com';

// Paid production host — only for real runs
export const DATAFORSEO_PRODUCTION_BASE_URL = 'https://api.dataforseo.com';
