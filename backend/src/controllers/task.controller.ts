import type { Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { bulkTaskService } from '../services/bulk-task.service';
import { taskService } from '../services/task.service';
import type {
  BulkUploadBodySchema,
  CreateTaskSchema,
  ListTasksSchema,
} from '../validators/task.validator';
import { sendSuccess } from '../utils/api-response.util';

type RequestWithValidatedQuery = Request & {
  validatedQuery: ListTasksSchema;
};

export const taskController = {
  createSingle: async (req: Request, res: Response): Promise<Response> => {
    const payload = req.body as CreateTaskSchema;
    const task = await taskService.createSingleTask(payload);

    return sendSuccess(res, task, MESSAGES.TASK_CREATED, HTTP_STATUS.CREATED);
  },

  list: async (req: Request, res: Response): Promise<Response> => {
    const query = (req as RequestWithValidatedQuery).validatedQuery;
    const result = await taskService.listTasks(query);

    return sendSuccess(res, result, MESSAGES.TASKS_FETCHED, HTTP_STATUS.OK);
  },

  bulkUpload: async (req: Request, res: Response): Promise<Response> => {
    const { created_by } = req.body as BulkUploadBodySchema;
    const result = await bulkTaskService.uploadCsv(req.file, created_by);

    return sendSuccess(res, result, MESSAGES.BULK_QUEUED, HTTP_STATUS.ACCEPTED);
  },
};
