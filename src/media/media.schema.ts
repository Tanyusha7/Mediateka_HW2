import { z } from "zod";
import { MediaStatus, MediaType } from "../../generated/prisma/enums.ts";

export const mediaTypeSchema = z.enum(MediaType);
export const mediaStatusSchema = z.enum(MediaStatus);

const titleSchema = z.string().trim().min(1).max(100);

export const ratingSchema = z.number().int().min(1).max(5);

export const createMediaSchema = z.strictObject({
  title: titleSchema,
  type: mediaTypeSchema,
  status: mediaStatusSchema.default("planned"),
  rating: ratingSchema.optional(),
});

export const updateMediaSchema = z
  .strictObject({
    title: titleSchema.optional(),
    type: mediaTypeSchema.optional(),
    status: mediaStatusSchema.optional(),
    rating: ratingSchema.optional(),
  })
  .refine((changes) => Object.keys(changes).length > 0, {
    error: "At least one field is required",
    // Skip when the body already has other errors, such as unknown fields.
    when: (payload) => payload.issues.length === 0,
  });

export const listMediaQuerySchema = z
  .object({
    status: mediaStatusSchema.optional(),
    type: mediaTypeSchema.optional(),
    sort: z.enum(["rating"]).optional(),
    // No default here: the refine below must see whether the client sent it.
    order: z.enum(["desc", "asc"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    perPage: z.coerce.number().int().min(1).max(100).default(20),
  })
  .superRefine(
    (query, ctx) => {
      if (query.order !== undefined && query.sort === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["order"],
          message: "Order is allowed only with sort=rating",
        });
      }
    },
    {
      // Run even when other fields are invalid, so the client gets an error
      // under each invalid field. Skip only when `sort` or `order` itself
      // failed: then its value cannot be trusted here.
      when: (payload) =>
        !payload.issues.some(
          (issue) => issue.path?.[0] === "sort" || issue.path?.[0] === "order",
        ),
    },
  );

export const mediaIdParamsSchema = z.object({
  id: z.coerce.number().int().min(1).max(2147483647),
});

export type MediaTypeValue = z.infer<typeof mediaTypeSchema>;
export type MediaStatusValue = z.infer<typeof mediaStatusSchema>;
export type CreateMediaInput = z.infer<typeof createMediaSchema>;
export type UpdateMediaInput = z.infer<typeof updateMediaSchema>;
export type ListMediaQuery = z.infer<typeof listMediaQuerySchema>;
export type MediaIdParams = z.infer<typeof mediaIdParamsSchema>;
