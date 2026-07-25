import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { uploadCsv } from '../middlewares/upload.middleware';
import { validateBody, validateQuery } from '../middlewares/validate.middleware';
import { asyncHandler } from '../utils/async-handler.util';
import {
  bulkUploadBodySchema,
  createTaskSchema,
  listTasksSchema,
} from '../validators/task.validator';

const taskRouter = Router();

taskRouter.get(
  '/',
  validateQuery(listTasksSchema),
  asyncHandler(taskController.list),
);

taskRouter.post(
  '/',
  validateBody(createTaskSchema),
  asyncHandler(taskController.createSingle),
);

taskRouter.post(
  '/bulk',
  uploadCsv,
  validateBody(bulkUploadBodySchema),
  asyncHandler(taskController.bulkUpload),
);

export { taskRouter };
