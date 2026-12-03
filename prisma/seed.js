const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding PrepYatra-DB...');

  const adminPasswordHash = await bcrypt.hash('Admin@123', 12);
  const sushilPasswordHash = await bcrypt.hash('Sushil7236', 12);
  const studentPasswordHash = await bcrypt.hash('Student@123', 12);

  await prisma.user.upsert({
    where: { email: 'codewithsushil7236@gmail.com' },
    update: {
      name: 'Sushil Kumar kushwaha',
      passwordHash: sushilPasswordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
    create: {
      name: 'Sushil Kumar kushwaha',
      email: 'codewithsushil7236@gmail.com',
      passwordHash: sushilPasswordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      adminProfile: {
        create: {
          department: 'Administration',
          permissions: { all: true },
        },
      },
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@prepyatra.in' },
    update: {},
    create: {
      name: 'PrepYatra Admin',
      email: 'admin@prepyatra.in',
      passwordHash: adminPasswordHash,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      adminProfile: {
        create: {
          department: 'Platform Operations',
          permissions: { all: true },
        },
      },
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@prepyatra.in' },
    update: {},
    create: {
      name: 'Aarav Sharma',
      email: 'student@prepyatra.in',
      passwordHash: studentPasswordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
      studentProfile: {
        create: {
          college: 'NIT Trichy',
          branch: 'Computer Science',
          graduationYear: 2026,
          targetRole: 'Software Engineer',
        },
      },
    },
  });

  const categories = [
    { name: 'DSA Sheets', slug: 'dsa-sheets', description: 'Curated educator-wise DSA preparation sheets', displayOrder: 1 },
    { name: 'Company Wise DSA', slug: 'company-wise-dsa', description: 'Company-specific coding interview problems', displayOrder: 2 },
    { name: '20 DSA Patterns', slug: 'dsa-patterns', description: 'Master the 20 essential problem-solving patterns', displayOrder: 3 },
    { name: 'Package Wise DSA', slug: 'package-wise-dsa', description: 'Problems grouped by target compensation tiers', displayOrder: 4 },
    { name: 'SQL Sheet', slug: 'sql-sheet', description: 'Structured SQL interview queries and concepts', displayOrder: 5 },
    { name: 'System Design Sheet', slug: 'system-design-sheet', description: 'High-Level & Low-Level System Design problems', displayOrder: 6 },
  ];

  const categoryMap = {};
  for (const cat of categories) {
    const record = await prisma.contentCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat, status: 'PUBLISHED' },
    });
    categoryMap[cat.slug] = record;
  }

  const striverSheet = await prisma.sheet.upsert({
    where: { slug: 'striver-a2z-dsa-sheet' },
    update: {},
    create: {
      categoryId: categoryMap['dsa-sheets'].id,
      title: 'Striver A2Z DSA Sheet',
      slug: 'striver-a2z-dsa-sheet',
      description: 'Complete A-to-Z Data Structures and Algorithms roadmap from basics to dynamic programming.',
      educator: 'Striver (Raj Vikramaditya)',
      isFeatured: true,
      displayOrder: 1,
      status: 'PUBLISHED',
      createdBy: admin.id,
    },
  });

  const basicsSection = await prisma.sheetSection.upsert({
    where: { sheetId_slug: { sheetId: striverSheet.id, slug: 'learn-the-basics' } },
    update: {},
    create: {
      sheetId: striverSheet.id,
      title: 'Learn the Basics',
      slug: 'learn-the-basics',
      displayOrder: 1,
      status: 'PUBLISHED',
    },
  });

  const mathTopic = await prisma.topic.upsert({
    where: { sheetId_slug: { sheetId: striverSheet.id, slug: 'basic-mathematics' } },
    update: {},
    create: {
      sheetId: striverSheet.id,
      sectionId: basicsSection.id,
      title: 'Basic Mathematics',
      slug: 'basic-mathematics',
      displayOrder: 1,
      status: 'PUBLISHED',
    },
  });

  const digitsSubtopic = await prisma.subtopic.upsert({
    where: { topicId_slug: { topicId: mathTopic.id, slug: 'digits-and-numbers' } },
    update: {},
    create: {
      topicId: mathTopic.id,
      title: 'Digits & Numbers',
      slug: 'digits-and-numbers',
      displayOrder: 1,
      status: 'PUBLISHED',
    },
  });

  const sampleQuestions = [
    {
      title: 'Count Digits in a Number',
      slug: 'count-digits-in-a-number',
      difficulty: 'EASY',
      problemStatement: 'Given an integer N, return the number of digits in N.',
      constraints: '1 <= N <= 10^9',
      timeComplexity: 'O(log10(N))',
      spaceComplexity: 'O(1)',
      leetcodeUrl: 'https://leetcode.com/problems/count-the-digits-that-divide-a-number/',
      displayOrder: 1,
    },
    {
      title: 'Reverse a Number',
      slug: 'reverse-a-number',
      difficulty: 'EASY',
      problemStatement: 'Given a signed 32-bit integer x, return x with its digits reversed.',
      constraints: '-2^31 <= x <= 2^31 - 1',
      timeComplexity: 'O(log10(N))',
      spaceComplexity: 'O(1)',
      leetcodeUrl: 'https://leetcode.com/problems/reverse-integer/',
      displayOrder: 2,
    },
    {
      title: 'Check Palindrome Number',
      slug: 'check-palindrome-number',
      difficulty: 'EASY',
      problemStatement: 'Given an integer x, return true if x is a palindrome, and false otherwise.',
      constraints: '-2^31 <= x <= 2^31 - 1',
      timeComplexity: 'O(log10(N))',
      spaceComplexity: 'O(1)',
      leetcodeUrl: 'https://leetcode.com/problems/palindrome-number/',
      displayOrder: 3,
    },
  ];

  for (const q of sampleQuestions) {
    await prisma.question.upsert({
      where: { slug: q.slug },
      update: {},
      create: {
        ...q,
        sheetId: striverSheet.id,
        sectionId: basicsSection.id,
        topicId: mathTopic.id,
        subtopicId: digitsSubtopic.id,
        status: 'PUBLISHED',
        createdBy: admin.id,
      },
    });
  }

  const subjects = [
    { name: 'Database Management Systems (DBMS)', slug: 'dbms', description: 'Normalization, SQL, Transactions, Indexing & ACID properties', displayOrder: 1 },
    { name: 'Operating Systems (OS)', slug: 'operating-systems', description: 'Processes, Threads, Deadlocks, Memory Management & Scheduling', displayOrder: 2 },
    { name: 'Computer Networks (CN)', slug: 'computer-networks', description: 'OSI Model, TCP/IP, HTTP/HTTPS, DNS & Routing', displayOrder: 3 },
    { name: 'Object-Oriented Programming (OOPS)', slug: 'oops', description: 'Encapsulation, Inheritance, Polymorphism, Abstraction & SOLID', displayOrder: 4 },
  ];

  for (const sub of subjects) {
    await prisma.subject.upsert({
      where: { slug: sub.slug },
      update: {},
      create: { ...sub, status: 'PUBLISHED' },
    });
  }

  console.log('Seed completed:', { admin: admin.email, student: student.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
