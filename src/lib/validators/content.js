import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(120).optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
  displayOrder: z.number().int().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
});

export const sheetSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().min(2).max(150),
  slug: z.string().min(2).max(160).optional(),
  description: z.string().optional(),
  educator: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  isFeatured: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
});

export const sectionSchema = z.object({
  sheetId: z.string().uuid(),
  title: z.string().min(1).max(150),
  slug: z.string().optional(),
  description: z.string().optional(),
  displayOrder: z.number().int().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
});

export const topicSchema = z.object({
  sheetId: z.string().uuid(),
  sectionId: z.string().uuid().nullable().optional(),
  title: z.string().min(1).max(150),
  slug: z.string().optional(),
  description: z.string().optional(),
  displayOrder: z.number().int().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
});

export const subtopicSchema = z.object({
  topicId: z.string().uuid(),
  title: z.string().min(1).max(150),
  slug: z.string().optional(),
  description: z.string().optional(),
  displayOrder: z.number().int().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
});

export const questionSchema = z.object({
  sheetId: z.string().uuid(),
  sectionId: z.string().uuid().nullable().optional(),
  topicId: z.string().uuid().nullable().optional(),
  subtopicId: z.string().uuid().nullable().optional(),
  title: z.string().min(2).max(200),
  slug: z.string().optional(),
  problemStatement: z.string().optional(),
  inputFormat: z.string().optional(),
  outputFormat: z.string().optional(),
  constraints: z.string().optional(),
  explanation: z.string().optional(),
  hints: z.string().optional(),
  editorial: z.string().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  timeComplexity: z.string().optional(),
  spaceComplexity: z.string().optional(),
  leetcodeUrl: z.string().url().or(z.literal('')).optional(),
  gfgUrl: z.string().url().or(z.literal('')).optional(),
  youtubeUrl: z.string().url().or(z.literal('')).optional(),
  articleUrl: z.string().url().or(z.literal('')).optional(),
  displayOrder: z.number().int().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  tags: z.array(z.string()).optional(),
  examples: z
    .array(
      z.object({
        input: z.string(),
        output: z.string(),
        explanation: z.string().optional(),
      })
    )
    .optional(),
  solutions: z
    .array(
      z.object({
        language: z.string(),
        code: z.string(),
        explanation: z.string().optional(),
      })
    )
    .optional(),
});
