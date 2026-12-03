import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';

export async function GET() {
  const { error } = await requirePermission(PERMISSIONS.DASHBOARD_VIEW);
  if (error) return error;

  const [countsRows, recentQuestions, recentStudents, recentLogs] = await Promise.all([
    prisma.$queryRaw`
      SELECT
        (SELECT COUNT(*)::int FROM users WHERE role = 'STUDENT') AS "totalStudents",
        (SELECT COUNT(*)::int FROM users WHERE role = 'STUDENT' AND status = 'ACTIVE') AS "activeStudents",
        (SELECT COUNT(*)::int FROM sheets) AS "totalSheets",
        (SELECT COUNT(*)::int FROM sheet_sections) AS "totalSections",
        (SELECT COUNT(*)::int FROM topics) AS "totalTopics",
        (SELECT COUNT(*)::int FROM subtopics) AS "totalSubtopics",
        (SELECT COUNT(*)::int FROM questions) AS "totalQuestions",
        (SELECT COUNT(*)::int FROM questions WHERE status = 'PUBLISHED') AS "publishedQuestions",
        (SELECT COUNT(*)::int FROM questions WHERE status = 'DRAFT') AS "draftQuestions",
        (SELECT COUNT(*)::int FROM playlists) AS "totalPlaylists",
        (SELECT COUNT(*)::int FROM import_jobs WHERE status IN ('PENDING', 'PROCESSING')) AS "pendingImports",
        (
          (SELECT COUNT(*)::int FROM interview_questions) +
          (SELECT COUNT(*)::int FROM hr_questions) +
          (SELECT COUNT(*)::int FROM email_templates) +
          (SELECT COUNT(*)::int FROM notes) +
          (SELECT COUNT(*)::int FROM resume_templates)
        ) AS "totalResources",
        (SELECT COUNT(*)::int FROM student_question_progress WHERE status = 'SOLVED') AS "totalSolvedProgress",
        (SELECT COUNT(*)::int FROM sheets s WHERE NOT EXISTS (SELECT 1 FROM questions q WHERE q.sheet_id = s.id)) AS "sheetsWithoutQuestions",
        (SELECT COUNT(*)::int FROM topics t WHERE NOT EXISTS (SELECT 1 FROM questions q WHERE q.topic_id = t.id)) AS "topicsWithoutQuestions",
        (SELECT COUNT(*)::int FROM questions q WHERE NOT EXISTS (SELECT 1 FROM question_links l WHERE l.question_id = q.id)) AS "questionsMissingLinks"
    `,
    prisma.question.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: { id: true, title: true, difficulty: true, status: true, updatedAt: true },
    }),
    prisma.user.findMany({
      where: { role: 'STUDENT' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, email: true, status: true, createdAt: true },
    }),
    prisma.adminActivityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { admin: { select: { name: true, role: true } } },
    }),
  ]);

  const c = countsRows[0] || {};

  return NextResponse.json({
    stats: {
      totalStudents: c.totalStudents ?? 0,
      activeStudents: c.activeStudents ?? 0,
      totalSheets: c.totalSheets ?? 0,
      totalSections: c.totalSections ?? 0,
      totalTopics: c.totalTopics ?? 0,
      totalSubtopics: c.totalSubtopics ?? 0,
      totalQuestions: c.totalQuestions ?? 0,
      publishedQuestions: c.publishedQuestions ?? 0,
      draftQuestions: c.draftQuestions ?? 0,
      totalResources: c.totalResources ?? 0,
      totalPlaylists: c.totalPlaylists ?? 0,
      pendingImports: c.pendingImports ?? 0,
    },
    recentContent: {
      questions: recentQuestions,
    },
    recentStudentActivity: {
      registrations: recentStudents,
      totalSolvedProgress: c.totalSolvedProgress ?? 0,
    },
    contentHealth: {
      sheetsWithoutQuestions: c.sheetsWithoutQuestions ?? 0,
      topicsWithoutQuestions: c.topicsWithoutQuestions ?? 0,
      questionsMissingLinks: c.questionsMissingLinks ?? 0,
      draftQuestions: c.draftQuestions ?? 0,
    },
    recentLogs,
  });
}
