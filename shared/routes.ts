import { z } from 'zod';
import { insertAccessCodeSchema, accessCodes, settings, insertSettingsSchema } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  forbidden: z.object({
    message: z.string(),
  }),
};

export const api = {
  // === Public / Child Routes ===
  auth: {
    validateCode: {
      method: 'POST' as const,
      path: '/api/auth/code',
      input: z.object({
        code: z.string().min(1),
        deviceId: z.string().min(1),
      }),
      responses: {
        200: z.object({ 
          valid: z.boolean(), 
          type: z.enum(['vip', 'standard']), 
          token: z.string() 
        }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  
  // === Admin / Mother Routes ===
  admin: {
    stats: {
      method: 'GET' as const,
      path: '/api/admin/stats',
      responses: {
        200: z.object({
          activeUsers: z.number(),
          totalCodes: z.number(),
          usedCodes: z.number(),
          vipUsers: z.number(),
        }),
        403: errorSchemas.forbidden,
      },
    },
    codes: {
      list: {
        method: 'GET' as const,
        path: '/api/admin/codes',
        responses: {
          200: z.array(z.custom<typeof accessCodes.$inferSelect>()),
          403: errorSchemas.forbidden,
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/admin/codes',
        input: insertAccessCodeSchema,
        responses: {
          201: z.custom<typeof accessCodes.$inferSelect>(),
          403: errorSchemas.forbidden,
        },
      },
      delete: {
        method: 'DELETE' as const,
        path: '/api/admin/codes/:id',
        responses: {
          204: z.void(),
          403: errorSchemas.forbidden,
        },
      },
    },
  },

  // === Settings Routes ===
  settings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings/:entityId',
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/settings/:entityId',
      input: insertSettingsSchema.partial(),
      responses: {
        200: z.custom<typeof settings.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
