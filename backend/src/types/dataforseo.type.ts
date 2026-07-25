import type { TaskPriority } from '../constants/priority.constant';

/** Payload for Google Organic Live Advanced (sandbox or production) */
export type DataForSeoLiveTaskPayload = {
  keyword: string;
  location_code: number;
  language_code: string;
  /** Stored in our DB; Live Advanced does not document this field */
  priority?: TaskPriority;
};

export type DataForSeoLiveAdvancedResponse = {
  version: string;
  status_code: number;
  status_message: string;
  time: string;
  cost: number;
  tasks_count: number;
  tasks_error: number;
  tasks: Array<{
    id: string;
    status_code: number;
    status_message: string;
    time: string;
    cost: number;
    result_count?: number;
    path?: string[];
    data?: Record<string, unknown>;
    result?: unknown;
  }>;
};
