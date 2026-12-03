import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { slugify } from '@/lib/utils';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const jobs = await prisma.importJob.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      sheet: { select: { title: true } },
      admin: { select: { name: true, email: true } },
      _count: { select: { errors: true } },
    },
  });

  return NextResponse.json({ jobs });
}

export async function POST(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const startTime = Date.now();
    const body = await request.json();
    const { sheetId, fileName, mode = 'ADD_NEW', publishImmediately = false, rows = [] } = body;

    if (!sheetId || !Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: 'sheetId and non-empty rows array are required' },
        { status: 400 }
      );
    }

    const job = await prisma.importJob.create({
      data: {
        adminId: user.id,
        sheetId,
        fileName: fileName || 'upload.csv',
        mode,
        status: 'PROCESSING',
        totalRows: rows.length,
      },
    });

    const sectionCache = new Map();
    const topicCache = new Map();
    const subtopicCache = new Map();

    const existingQuestions = await prisma.question.findMany({
      where: { sheetId },
      select: { id: true, title: true },
    });
    const existingSet = new Set(existingQuestions.map((q) => q.title.toLowerCase().trim()));

    const toCreate = [];
    const errorRecords = [];
    let skippedRows = 0;
    let duplicateRows = 0;
    let failedRows = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 1;
      const title = String(row.title || '').trim();

      if (!title) {
        failedRows++;
        errorRecords.push({
          jobId: job.id,
          rowNumber,
          rawRow: row,
          message: 'Missing question title',
        });
        continue;
      }

      const rawDiff = String(row.difficulty || 'MEDIUM').toUpperCase().trim();
      const difficulty = ['EASY', 'MEDIUM', 'HARD'].includes(rawDiff) ? rawDiff : 'MEDIUM';
      const externalUrl = String(row.externalUrl || row.problemUrl || '').trim();
      const leetcodeUrl =
        String(row.leetcodeUrl || '').trim() || (externalUrl.includes('leetcode') ? externalUrl : null);
      const gfgUrl =
        String(row.gfgUrl || '').trim() || (externalUrl.includes('geeksforgeeks') ? externalUrl : null);
      const youtubeUrl = String(row.youtubeUrl || '').trim() || null;

      const sectionTitle = String(row.section || '').trim();
      const topicTitle = String(row.topic || '').trim();
      const subtopicTitle = String(row.subtopic || '').trim();

      let sectionId = null;
      if (sectionTitle) {
        const secSlug = slugify(sectionTitle);
        if (sectionCache.has(secSlug)) {
          sectionId = sectionCache.get(secSlug);
        } else {
          const sec = await prisma.sheetSection.upsert({
            where: { sheetId_slug: { sheetId, slug: secSlug } },
            update: {},
            create: { sheetId, title: sectionTitle, slug: secSlug, status: 'PUBLISHED' },
          });
          sectionId = sec.id;
          sectionCache.set(secSlug, sectionId);
        }
      }

      let topicId = null;
      if (topicTitle) {
        const topSlug = slugify(topicTitle);
        if (topicCache.has(topSlug)) {
          topicId = topicCache.get(topSlug);
        } else {
          const top = await prisma.topic.upsert({
            where: { sheetId_slug: { sheetId, slug: topSlug } },
            update: {},
            create: {
              sheetId,
              sectionId,
              title: topicTitle,
              slug: topSlug,
              status: 'PUBLISHED',
              displayOrder: topicCache.size + 1,
            },
          });
          topicId = top.id;
          topicCache.set(topSlug, topicId);
        }
      }

      let subtopicId = null;
      if (subtopicTitle && topicId) {
        const subSlug = slugify(subtopicTitle);
        const subKey = `${topicId}:${subSlug}`;
        if (subtopicCache.has(subKey)) {
          subtopicId = subtopicCache.get(subKey);
        } else {
          const sub = await prisma.subtopic.upsert({
            where: { topicId_slug: { topicId, slug: subSlug } },
            update: {},
            create: {
              topicId,
              title: subtopicTitle,
              slug: subSlug,
              status: 'PUBLISHED',
              displayOrder: subtopicCache.size + 1,
            },
          });
          subtopicId = sub.id;
          subtopicCache.set(subKey, subtopicId);
        }
      }

      if (existingSet.has(title.toLowerCase())) {
        duplicateRows++;
        skippedRows++;
        continue;
      }
      existingSet.add(title.toLowerCase());

      toCreate.push({
        sheetId,
        sectionId,
        topicId,
        subtopicId,
        title,
        slug: `${slugify(title)}-${Date.now().toString(36)}-${rowNumber}`,
        problemStatement: row.problemStatement || null,
        difficulty,
        leetcodeUrl,
        gfgUrl,
        youtubeUrl,
        articleUrl:
          externalUrl && !externalUrl.includes('leetcode') && !externalUrl.includes('geeksforgeeks')
            ? externalUrl
            : null,
        displayOrder: Number(row.displayOrder) || rowNumber,
        status: publishImmediately ? 'PUBLISHED' : 'DRAFT',
        createdBy: user.id,
      });
    }

    if (toCreate.length > 0) {
      await prisma.question.createMany({ data: toCreate, skipDuplicates: true });
    }

    if (errorRecords.length > 0) {
      await prisma.importError.createMany({ data: errorRecords });
    }

    const importedRows = toCreate.length;
    await prisma.importJob.update({
      where: { id: job.id },
      data: {
        status: 'COMPLETED',
        validRows: rows.length - failedRows,
        importedRows,
        updatedRows: 0,
        skippedRows,
        duplicateRows,
        failedRows,
        completedAt: new Date(),
      },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'CSV_IMPORT',
        entityType: 'ImportJob',
        entityId: job.id,
        details: { fileName, importedRows, skippedRows, failedRows },
      },
    });

    const durationMs = Date.now() - startTime;
    return NextResponse.json({
      jobId: job.id,
      totalRows: rows.length,
      importedRows,
      updatedRows: 0,
      skippedRows,
      duplicateRows,
      failedRows,
      durationMs,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'CSV import failed' }, { status: 500 });
  }
}
