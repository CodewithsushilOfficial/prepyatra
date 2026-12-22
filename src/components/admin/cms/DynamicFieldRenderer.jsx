'use client';

export default function DynamicFieldRenderer({ fields = [], values = {}, onChange }) {
  if (!Array.isArray(fields) || fields.length === 0) {
    return null;
  }

  function updateValue(fieldId, val) {
    onChange({ ...values, [fieldId]: val });
  }

  return (
    <div className="space-y-4 pt-2 border-t border-(--line)">
      <div className="text-xs font-semibold uppercase tracking-wider text-(--mute)">
        Dynamic Content Fields
      </div>

      {fields.map((field) => {
        const val = values[field.id] ?? field.defaultValue ?? '';

        if (field.fieldType === 'TEXTAREA' || field.fieldType === 'RICH_TEXT' || field.fieldType === 'CODE' || field.fieldType === 'JSON') {
          return (
            <div key={field.id}>
              <label className="block text-xs font-medium text-(--mute) mb-1">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
              <textarea
                rows={field.fieldType === 'RICH_TEXT' ? 5 : 3}
                required={field.required}
                value={typeof val === 'string' ? val : JSON.stringify(val, null, 2)}
                onChange={(e) => updateValue(field.id, e.target.value)}
                placeholder={field.placeholder || ''}
                className={`w-full rounded-xl border border-(--line) bg-(--bg) p-3 text-sm text-(--ink) ${
                  field.fieldType === 'CODE' || field.fieldType === 'JSON' ? 'font-mono text-xs' : ''
                }`}
              />
              {field.helpText && (
                <p className="text-[11px] text-(--mute) mt-1">{field.helpText}</p>
              )}
            </div>
          );
        }

        if (field.fieldType === 'CHECKBOX') {
          return (
            <label key={field.id} className="flex items-center gap-2 text-sm text-(--ink) cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(val)}
                onChange={(e) => updateValue(field.id, e.target.checked)}
                className="rounded border-(--line)"
              />
              <span>{field.label}</span>
            </label>
          );
        }

        if (field.fieldType === 'DROPDOWN' && Array.isArray(field.options)) {
          return (
            <div key={field.id}>
              <label className="block text-xs font-medium text-(--mute) mb-1">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
              <select
                required={field.required}
                value={val}
                onChange={(e) => updateValue(field.id, e.target.value)}
                className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
              >
                <option value="">Select...</option>
                {field.options.map((opt) => (
                  <option key={String(opt)} value={String(opt)}>
                    {String(opt)}
                  </option>
                ))}
              </select>
            </div>
          );
        }

        const inputType =
          field.fieldType === 'NUMBER'
            ? 'number'
            : field.fieldType === 'DATE'
            ? 'date'
            : field.fieldType === 'VIDEO_URL' || field.fieldType === 'IMAGE' || field.fieldType === 'FILE'
            ? 'url'
            : 'text';

        return (
          <div key={field.id}>
            <label className="block text-xs font-medium text-(--mute) mb-1">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            <input
              type={inputType}
              required={field.required}
              value={val}
              onChange={(e) => updateValue(field.id, e.target.value)}
              placeholder={field.placeholder || ''}
              className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
            />
            {field.helpText && (
              <p className="text-[11px] text-(--mute) mt-1">{field.helpText}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
