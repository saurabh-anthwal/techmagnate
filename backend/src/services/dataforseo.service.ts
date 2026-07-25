import axios, { AxiosError } from 'axios';
import { env } from '../config/env.config';
import {
  DATAFORSEO_PATHS,
} from '../constants/dataforseo.constant';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import type {
  DataForSeoLiveAdvancedResponse,
  DataForSeoLiveTaskPayload,
} from '../types/dataforseo.type';
import { AppError } from '../utils/app-error.util';

const createClient = () => {
  if (!env.DATAFORSEO_LOGIN || !env.DATAFORSEO_PASSWORD) {
    throw new AppError(
      'DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD are required',
      HTTP_STATUS.SERVICE_UNAVAILABLE,
    );
  }

  return axios.create({
    baseURL: env.DATAFORSEO_BASE_URL,
    auth: {
      username: env.DATAFORSEO_LOGIN,
      password: env.DATAFORSEO_PASSWORD,
    },
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 60_000,
  });
};

export const dataForSeoService = {
  /**
   * Google Organic Live Advanced
   * Sandbox:  POST https://sandbox.dataforseo.com/v3/serp/google/organic/live/advanced
   * Live:     POST https://api.dataforseo.com/v3/serp/google/organic/live/advanced
   * Live method accepts only 1 task per request.
   */
  createOrganicLiveAdvanced: async (
    payload: DataForSeoLiveTaskPayload,
  ): Promise<DataForSeoLiveAdvancedResponse> => {
    if (!env.DATAFORSEO_ENABLED) {
      throw new AppError(
        'DataForSEO is disabled. Set DATAFORSEO_ENABLED=true and use sandbox credentials.',
        HTTP_STATUS.SERVICE_UNAVAILABLE,
      );
    }

    // Live Advanced documented fields only (priority is for our DB / task_post)
    const body = [
      {
        keyword: payload.keyword,
        location_code: payload.location_code,
        language_code: payload.language_code,
      },
    ];

    try {
      const client = createClient();
      const { data } = await client.post<DataForSeoLiveAdvancedResponse>(
        DATAFORSEO_PATHS.GOOGLE_ORGANIC_LIVE_ADVANCED,
        body,
      );

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        throw new AppError(
          error.response?.data?.status_message ?? MESSAGES.DATAFORSEO_FAILED,
          HTTP_STATUS.BAD_GATEWAY,
          error.response?.data,
        );
      }

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(MESSAGES.DATAFORSEO_FAILED, HTTP_STATUS.BAD_GATEWAY);
    }
  },
};
