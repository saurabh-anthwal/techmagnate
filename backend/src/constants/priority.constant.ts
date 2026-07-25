export const TASK_PRIORITY = {
  NORMAL: 1,
  HIGH: 2,
} as const;

export const ALLOWED_PRIORITIES = [
  TASK_PRIORITY.NORMAL,
  TASK_PRIORITY.HIGH,
] as const;

export type TaskPriority = (typeof ALLOWED_PRIORITIES)[number];
