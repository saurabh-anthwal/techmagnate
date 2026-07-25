import { Schema, model, type InferSchemaType, type Model } from 'mongoose';
import { ALLOWED_PRIORITIES } from '../constants/priority.constant';

const taskSchema = new Schema(
  {
    task_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    status_code: {
      type: Number,
      required: true,
    },
    status_message: {
      type: String,
      required: true,
    },
    cost: {
      type: Number,
      required: true,
      default: 0,
    },
    time: {
      type: String,
      required: true,
    },
    keyword: {
      type: String,
      required: true,
      index: true,
    },
    location_code: {
      type: Number,
      required: true,
    },
    language_code: {
      type: String,
      required: true,
    },
    priority: {
      type: Number,
      required: true,
      enum: ALLOWED_PRIORITIES,
    },
    created_by: {
      type: String,
      required: true,
      index: true,
    },
  },
  {
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    versionKey: false,
  },
);

export type TaskDocument = InferSchemaType<typeof taskSchema> & {
  _id: Schema.Types.ObjectId;
};

export const TaskModel: Model<TaskDocument> = model<TaskDocument>(
  'Task',
  taskSchema,
);
