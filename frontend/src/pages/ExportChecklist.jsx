import { useState, useEffect, useCallback } from 'react';
import { useGenerate } from '../hooks/useGenerate.js';
import { useHealth } from '../hooks/useHealth.js';
import { api } from '../services/api.js';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { ConfigNotice } from '../components/ui/ConfigNotice.jsx';
import { FormField } from '../components/forms/FormField.jsx';
import { SelectField } from '../components/forms/SelectField.jsx';
import { Input } from '../components/forms/FormField.jsx';

const EFFORT_VARIANTS = { Low: 'success', Medium: 'warning', High: 'danger' };

function storageKey(params) {
  return `exportlens-checklist-${params.productCategory}-${params.destinationCountry}`;
}

export default function ExportChecklist() {
  const { health } = useHealth();
  const { generate, loading, error, result } = useGenerate(api.generateChecklist);

  const [categories, setCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [form, setForm] = useState({ productCategory: '', destinationCountry: '', businessType: '' });
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState({});
  const [lastParams, setLastParams] = useState(null);

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
    api.countries().then(setCountries).catch(() => {});
  }, []);

  // Load saved progress when params change
  useEffect(() => {
    if (lastParams) {
      const saved = localStorage.getItem(storageKey(lastParams));
      setChecked(saved ? JSON.parse(saved) : {});
    }
  }, [lastParams]);

  // Persist checked state
  useEffect(() => {
    if (lastParams && Object.keys(checked).length) {
      localStorage.setItem(storageKey(lastParams), JSON.stringify(checked));
    }
  }, [checked, lastParams]);

  function set(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      setErrors((er) => ({ ...er, [field]: undefined }));
    };
  }

  function validate() {
    const errs = {};
    if (!form.productCategory) errs.productCategory = 'Please select a category.';
    if (!form.destinationCountry) errs.destinationCountry = 'Please select a country.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLastParams({ ...form });
    generate(form);
  }

  function toggleItem(id) {
    setChecked((c) => {
      const updated = { ...c, [id]: !c[id] };
      if (lastParams) localStorage.setItem(storageKey(lastParams), JSON.stringify(updated));
      return updated;
    });
  }

  function resetChecklist() {
    setChecked({});
    if (lastParams) localStorage.removeItem(storageKey(lastParams));
  }

  // Calculate overall progress
  const allItems = result?.groups?.flatMap((g) => g.items) ?? [];
  const totalItems = allItems.length;
  const completedItems = allItems.filter((i) => checked[i.id]).length;
  const pct = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">✅ Export Checklist</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          A tailored step-by-step export preparation checklist. Official links come from curated sources — never from AI.
        </p>
      </div>

      {!health?.configured && <ConfigNotice />}

      <Card>
        <CardHeader title="Generate Checklist" subtitle="Choose your product and destination" icon="🗂️" />
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Product Category" id="productCategory" required error={errors.productCategory}>
            <SelectField id="productCategory" value={form.productCategory} onChange={set('productCategory')} placeholder="Select category">
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectField>
          </FormField>

          <FormField label="Destination Country" id="destinationCountry" required error={errors.destinationCountry}>
            <SelectField id="destinationCountry" value={form.destinationCountry} onChange={set('destinationCountry')} placeholder="Select country">
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </SelectField>
          </FormField>

          <FormField label="Business Type" id="businessType" hint="Optional — e.g. small artisan, manufacturer">
            <Input id="businessType" value={form.businessType} onChange={set('businessType')} placeholder="e.g. Small artisan, manufacturer" maxLength={100} />
          </FormField>

          <div className="md:col-span-3">
            <Button type="submit" loading={loading} disabled={!health?.configured} className="w-full md:w-auto">
              {loading ? 'Generating…' : '✅ Generate Checklist'}
            </Button>
          </div>
        </form>
      </Card>

      {loading && <Spinner label="Building your export checklist…" />}
      {error && <Alert type="error" title="Generation failed">{error}</Alert>}

      {result && (
        <div className="space-y-4">
          {/* Progress bar */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">
                  Export Readiness — {result.productCategory} → {result.countryName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {completedItems} of {totalItems} tasks completed
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{pct}%</span>
                <Button variant="ghost" size="sm" onClick={resetChecklist}>Reset</Button>
              </div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
              <div
                className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </Card>

          {/* Checklist groups */}
          {result.groups?.map((group) => {
            const groupCompleted = group.items.filter((i) => checked[i.id]).length;
            return (
              <Card key={group.id}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{group.icon}</span>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{group.title}</h3>
                  </div>
                  <Badge variant={groupCompleted === group.items.length ? 'success' : 'default'}>
                    {groupCompleted}/{group.items.length}
                  </Badge>
                </div>

                <ul className="space-y-3">
                  {group.items.map((item) => (
                    <li
                      key={item.id}
                      className={`flex gap-3 p-3 rounded-xl border cursor-pointer transition-all
                        ${checked[item.id]
                          ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/50 dark:bg-emerald-950/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-700'
                        }`}
                      onClick={() => toggleItem(item.id)}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all
                          ${checked[item.id]
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-gray-300 dark:border-gray-600'
                          }`}
                        >
                          {checked[item.id] && <span className="text-xs">✓</span>}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`font-medium text-sm ${checked[item.id] ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-gray-100'}`}>
                            {item.title}
                          </p>
                          <Badge variant={EFFORT_VARIANTS[item.effort] || 'default'}>{item.effort}</Badge>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.description}</p>
                        {item.officialLink && (
                          <a
                            href={item.officialLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 mt-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            🔗 {item.officialLink.title} ↗
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}

          <p className="text-xs text-gray-400 dark:text-gray-600 text-center">
            Your progress is saved automatically in your browser. Official links come from curated government sources — not AI generated.
          </p>
        </div>
      )}

      {!result && !loading && !error && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-5xl mb-4">✅</span>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Select your product category and destination to generate your checklist.</p>
        </div>
      )}
    </div>
  );
}
