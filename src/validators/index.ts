import { z } from 'zod';

export const generateSchema = z.object({
    templateSlug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
    inputData: z.record(
        z.string(),
        z.union([
            z.string().max(5000),
            z.number(),
            z.boolean(),
            z.null()
        ])
    )
});

export const tokenSchema = z.object({
    token: z.string().length(16).regex(/^[a-zA-Z0-9]+$/),
});
