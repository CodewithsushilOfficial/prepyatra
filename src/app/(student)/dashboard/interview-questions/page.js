'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  HelpCircle,
  Search,
  Database,
  Globe,
  Code2,
  Smartphone,
  Cloud,
  Server,
  ListChecks,
} from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

function getTechLogo(slug) {
  const map = {
    'javascript-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg',
    'typescript-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg',
    'reactjs-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
    'nodejs-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg',
    'nextjs-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg',
    'git-github-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg',
    'spring-boot-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg',
    'angular-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angularjs/angularjs-original.svg',
    'cpp-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg',
    'java-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg',
    'python-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
    'rust-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/rust/rust-original.svg',
    'go-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original.svg',
    'react-native-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
    'swift-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swift/swift-original.svg',
    'flutter-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg',
    'android-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/android/android-original.svg',
    'aws-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg',
    'docker-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg',
    'kuberneties-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg',
    'terraform-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/terraform/terraform-original.svg',
    'postgresql-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
    'mongodb-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg',
    'redis-questions': 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg',
  };
  return map[slug] || null;
}

function getGroupIcon(groupName) {
  if (groupName === 'Web Development') return Globe;
  if (groupName === 'Programming Languages') return Code2;
  if (groupName === 'Mobile Development') return Smartphone;
  if (groupName === 'DevOps') return Cloud;
  if (groupName === 'Databases') return Server;
  return Database;
}

export default function StudentInterviewQuestionsPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/student/most-asked-questions')
      .then((res) => res.json())
      .then((json) => {
        setGroups(json.groups || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((grp) => ({
        ...grp,
        technologies: grp.technologies.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            (t.description && t.description.toLowerCase().includes(q)) ||
            grp.name.toLowerCase().includes(q)
        ),
      }))
      .filter((grp) => grp.technologies.length > 0);
  }, [groups, search]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <PageHeader
          title="Most Asked Interview Questions"
          description="Frequently asked technical interview questions across various technologies"
        />

        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search technologies (e.g., JavaScript, React, Python...)"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-(--line) bg-(--panel) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={8} />
      ) : filteredGroups.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title={search ? 'No matching technologies found' : 'No interview questions published yet'}
          description="Published technology question banks will appear here."
        />
      ) : (
        <div className="space-y-10">
          {filteredGroups.map((grp) => {
            const Icon = getGroupIcon(grp.name);
            return (
              <section key={grp.name} className="space-y-4">
                <h2 className="font-display text-lg font-bold text-(--ink)">{grp.name}</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {grp.technologies.map((t) => {
                    const logoUrl = getTechLogo(t.slug);
                    return (
                    <Link
                      key={t.id}
                      href={`/dashboard/interview-questions/${t.slug}`}
                      className="group rounded-xl border border-(--line) bg-(--panel) p-5 hover:border-(--pri) transition-colors flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-(--bg-secondary) border border-(--line) flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                            {logoUrl ? (
                              <img src={logoUrl} alt={t.name} className="h-full w-full object-contain" />
                            ) : (
                              <Icon className="h-4 w-4 text-(--pri)" />
                            )}
                          </div>
                          <h3 className="font-display text-sm font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-1">
                            {t.name}
                          </h3>
                        </div>
                        {t.description && (
                          <p className="text-xs text-(--mute) line-clamp-3 leading-relaxed">
                            {t.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-(--mute) pt-2 border-t border-(--line)/60">
                        <ListChecks className="h-3.5 w-3.5" />
                        <span>{t.totalQuestions} Questions</span>
                      </div>
                    </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
