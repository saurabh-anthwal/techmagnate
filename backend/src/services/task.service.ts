import type { FilterQuery, SortOrder } from 'mongoose';
import { DATAFORSEO_SUCCESS_CODE } from '../constants/dataforseo.constant';
import { HTTP_STATUS } from '../constants/http-status.constant';
import { MESSAGES } from '../constants/messages.constant';
import { TaskModel, type TaskDocument } from '../models/task.model';
import type {
  CreateTaskSchema,
  ListTasksSchema,
} from '../validators/task.validator';
import { SEARCHABLE_COLUMNS } from '../validators/task.validator';
import { AppError } from '../utils/app-error.util';
import { dataForSeoService } from './dataforseo.service';

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeKeyword = (keyword: string): string =>
  keyword.trim().toLowerCase();

const buildFilter = (query: ListTasksSchema): FilterQuery<TaskDocument> => {
  const filter: FilterQuery<TaskDocument> = {};

  if (query.priority !== undefined) filter.priority = query.priority;
  if (query.status_code !== undefined) filter.status_code = query.status_code;
  if (query.language_code) filter.language_code = query.language_code;
  if (query.location_code !== undefined) filter.location_code = query.location_code;
  if (query.created_by) filter.created_by = query.created_by;

  if (query.search) {
    const searchRegex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = SEARCHABLE_COLUMNS.map((column) => ({ [column]: searchRegex }));
  }

  return filter;
};

export const taskService = {
  existsByKeyword: async (keyword: string): Promise<boolean> => {
    const existing = await TaskModel.exists({
      keyword: {
        $regex: new RegExp(`^${escapeRegex(normalizeKeyword(keyword))}$`, 'i'),
      },
    }).exec();

    return Boolean(existing);
  },

  findExistingKeywords: async (keywords: string[]): Promise<Set<string>> => {
    if (keywords.length === 0) {
      return new Set();
    }

    const uniqueNormalized = [...new Set(keywords.map(normalizeKeyword))];
    const existing = await TaskModel.find({
      $or: uniqueNormalized.map((keyword) => ({
        keyword: { $regex: new RegExp(`^${escapeRegex(keyword)}$`, 'i') },
      })),
    })
      .select('keyword')
      .lean()
      .exec();

    return new Set(existing.map((task) => normalizeKeyword(task.keyword)));
  },

  createSingleTask: async (input: CreateTaskSchema) => {
    if (await taskService.existsByKeyword(input.keyword)) {
      throw new AppError(MESSAGES.KEYWORD_DUPLICATE, HTTP_STATUS.CONFLICT);
    }

    const response = await dataForSeoService.createOrganicLiveAdvanced({
      keyword: input.keyword,
      language_code: input.language,
      location_code: input.location,
      priority: input.priority,
    });

    const remoteTask = response.tasks?.[0];

    if (!remoteTask?.id) {
      throw new AppError(
        response.status_message || MESSAGES.DATAFORSEO_FAILED,
        HTTP_STATUS.BAD_GATEWAY,
        response,
      );
    }

    if (
      response.status_code !== DATAFORSEO_SUCCESS_CODE &&
      remoteTask.status_code !== DATAFORSEO_SUCCESS_CODE
    ) {
      throw new AppError(
        remoteTask.status_message ||
          response.status_message ||
          MESSAGES.DATAFORSEO_FAILED,
        HTTP_STATUS.BAD_GATEWAY,
        response,
      );
    }

    const savedTask = await TaskModel.create({
      task_id: remoteTask.id,
      status_code: remoteTask.status_code ?? response.status_code,
      status_message: remoteTask.status_message ?? response.status_message,
      cost: remoteTask.cost ?? response.cost ?? 0,
      time: remoteTask.time ?? response.time,
      keyword: input.keyword,
      location_code: input.location,
      language_code: input.language,
      priority: input.priority,
      created_by: input.created_by,
    });

    return {
      task_id: savedTask.task_id,
      status_code: savedTask.status_code,
      status_message: savedTask.status_message,
      cost: savedTask.cost,
      time: savedTask.time,
      keyword: savedTask.keyword,
      location_code: savedTask.location_code,
      language_code: savedTask.language_code,
      priority: savedTask.priority,
      created_by: savedTask.created_by,
      created_at: savedTask.created_at,
    };
  },

  listTasks: async (query: ListTasksSchema) => {
    const filter = buildFilter(query);
    const skip = (query.page - 1) * query.limit;
    const sort: Record<string, SortOrder> = {
      [query.sortBy]: query.sortOrder === 'asc' ? 1 : -1,
    };
    const projection: Record<string, 0 | 1> = { _id: 0 };
    for (const column of query.columns) {
      projection[column] = 1;
    }

    const [items, total] = await Promise.all([
      TaskModel.find(filter, projection)
        .sort(sort)
        .skip(skip)
        .limit(query.limit)
        .lean()
        .exec(),
      TaskModel.countDocuments(filter).exec(),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);

    return {
      items,
      columns: query.columns,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPrevPage: query.page > 1 && totalPages > 0,
      },
    };
  },
};
