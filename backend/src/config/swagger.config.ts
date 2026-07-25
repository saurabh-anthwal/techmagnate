export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Techmagnate Task API',
    version: '1.0.0',
    description:
      'DataForSEO SERP task management API — create tasks, bulk CSV upload, and list tasks.',
    contact: {
      name: 'Saurabh Anthwal',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development',
    },
  ],
  tags: [
    { name: 'Health', description: 'Service health' },
    { name: 'Tasks', description: 'Task create / list / bulk upload' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: {
          200: {
            description: 'Service is healthy',
            content: {
              'application/json': {
                example: { success: true, message: 'OK' },
              },
            },
          },
        },
      },
    },
    '/api/v1/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'List tasks (server-side pagination)',
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', default: 1 },
          },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', default: 10, maximum: 100 },
          },
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
          },
          {
            name: 'sortBy',
            in: 'query',
            schema: { type: 'string', default: 'created_at' },
          },
          {
            name: 'sortOrder',
            in: 'query',
            schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
          },
          {
            name: 'priority',
            in: 'query',
            schema: { type: 'integer', enum: [1, 2] },
          },
          {
            name: 'language_code',
            in: 'query',
            schema: { type: 'string', example: 'en' },
          },
          {
            name: 'location_code',
            in: 'query',
            schema: { type: 'integer', example: 2840 },
          },
          {
            name: 'columns',
            in: 'query',
            schema: {
              type: 'string',
              example: 'task_id,keyword,priority,status_code,cost,created_at',
            },
          },
        ],
        responses: {
          200: { description: 'Tasks fetched successfully' },
        },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a single task',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: [
                  'keyword',
                  'language',
                  'location',
                  'priority',
                  'created_by',
                ],
                properties: {
                  keyword: { type: 'string', example: 'react developer' },
                  language: { type: 'string', example: 'en' },
                  location: { type: 'integer', example: 2840 },
                  priority: { type: 'integer', enum: [1, 2], example: 1 },
                  created_by: { type: 'string', example: 'admin' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Task created successfully' },
          409: { description: 'Duplicate keyword' },
          422: { description: 'Validation failed / invalid DataForSEO field' },
        },
      },
    },
    '/api/v1/tasks/bulk': {
      post: {
        tags: ['Tasks'],
        summary: 'Bulk upload tasks via CSV',
        description:
          'Upload a CSV with headers: keyword,language,location,priority. Valid rows are queued in batches of 100.',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['file'],
                properties: {
                  file: {
                    type: 'string',
                    format: 'binary',
                    description: 'CSV file',
                  },
                  created_by: {
                    type: 'string',
                    example: 'admin',
                    description: 'Applied to all valid rows',
                  },
                },
              },
            },
          },
        },
        responses: {
          202: { description: 'Valid tasks queued for processing' },
          400: { description: 'CSV missing or invalid' },
        },
      },
    },
  },
} as const;
