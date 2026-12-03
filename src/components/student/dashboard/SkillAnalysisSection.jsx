'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, ProgressBar } from '@/components/shared/ui';

export default function SkillAnalysisSection({ skillAnalysis = [] }) {
  const hasData = skillAnalysis.length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Skill Analysis */}
      <Card className="p-5">
        <div className="mb-4">
          <h2 className="font-display text-base font-bold text-[var(--ink)]">Skill Analysis</h2>
          <p className="text-xs text-[var(--mute)] mt-0.5">
            Category-wise preparation progress across published content.
          </p>
        </div>

        {!hasData ? (
          <div className="py-10 text-center text-xs text-[var(--mute)]">
            No published categories available yet.
          </div>
        ) : (
          <div className="space-y-4">
            {skillAnalysis.map((cat) => (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">{cat.name}</span>
                  <span className="text-[var(--mute)]">
                    <strong className="text-[var(--ink)]">{cat.completed}</strong> / {cat.available}{' '}
                    ({cat.percentage}%)
                  </span>
                </div>
                <ProgressBar value={cat.percentage} />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Category Breakdown */}
      <Card className="p-5">
        <div className="mb-4">
          <h2 className="font-display text-base font-bold text-[var(--ink)]">Category Breakdown</h2>
          <p className="text-xs text-[var(--mute)] mt-0.5">
            Solved vs available questions by preparation category.
          </p>
        </div>

        {!hasData ? (
          <div className="py-10 text-center text-xs text-[var(--mute)]">
            No category data to visualize yet.
          </div>
        ) : (
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillAnalysis} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'var(--mute)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--mute)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--panel)',
                    borderColor: 'var(--line)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: 'var(--ink)',
                  }}
                />
                <Bar dataKey="completed" name="Solved" fill="var(--pri)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="remaining" name="Remaining" fill="var(--line)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
}
