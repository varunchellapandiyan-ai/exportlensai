import { useState, useEffect } from 'react';
import { useGenerate } from '../hooks/useGenerate.js';
import { useHealth } from '../hooks/useHealth.js';
import { api } from '../services/api.js';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { CopyButton } from '../components/ui/CopyButton.jsx';
import { ConfigNotice } from '../components/ui/ConfigNotice.jsx';
import { FormField, Input } from '../components/forms/FormField.jsx';
import { SelectField } from '../components/forms/SelectField.jsx';

function Section({ title, icon, items }) {
  if (!items?.length) return null;
  return (
    <Card>
      <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">{icon} {title}</h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
            <span className="text-indigo-400 mt-1 flex-shrink-0">▸</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function MarketAssistant() {
  const { health } = useHealth();
  const { generate, loading, error, result } = useGenerate(api.analyzeMarket);

  const [categories, setCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [form, setForm] = useState({ productName: '', productCategory: '', targetCountry: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    api.categories().then(setCategories).catch(() => {});
    api.countries().then(setCountries).catch(() => {});
  }, []);

  function set(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      setErrors((er) => ({ ...er, [field]: undefined }));
    };
  }

  function validate() {
    const errs = {};
    if (!form.productName.trim()) errs.productName = 'Product name is required.';
    if (!form.productCategory) errs.productCategory = 'Please select a category.';
    if (!form.targetCountry) errs.targetCountry = 'Please select a destination country.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    generate(form);
  }

  const briefText = result?.data
    ? `Market Brief: ${form.productName} → ${result.meta?.countryName}\n\n` +
      `Overview:\n${result.data.overview}\n\n` +
      `Opportunities:\n${result.data.opportunities?.map((o) => '• ' + o).join('\n')}`
    : '';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">🌍 Market Assistant</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Explore potential markets for your product. AI-generated insights for preliminary research only.
        </p>
      </div>

      {!health?.configured && <ConfigNotice />}

      <Card>
        <CardHeader title="Market Research Brief" subtitle="Enter your product and target market" icon="🔍" />
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField label="Product Name" id="productName" required error={errors.productName}>
            <Input id="productName" value={form.productName} onChange={set('productName')} placeholder="e.g. Brass Dhokra Figurine" maxLength={100} />
          </FormField>

          <FormField label="Category" id="productCategory" required error={errors.productCategory}>
            <SelectField id="productCategory" value={form.productCategory} onChange={set('productCategory')} placeholder="Select category">
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectField>
          </FormField>

          <FormField label="Target Country" id="targetCountry" required error={errors.targetCountry}>
            <SelectField id="targetCountry" value={form.targetCountry} onChange={set('targetCountry')} placeholder="Select country">
              {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
            </SelectField>
          </FormField>

          <div className="md:col-span-3">
            <Button type="submit" loading={loading} disabled={!health?.configured} className="w-full md:w-auto">
              {loading ? 'Researching…' : '🔍 Generate Market Brief'}
            </Button>
          </div>
        </form>
      </Card>

      {loading && <Spinner label="Generating market research brief…" />}
      {error && <Alert type="error" title="Research failed">{error}</Alert>}

      {result?.data && (
        <div className="space-y-4">
          {/* Disclaimer — always first */}
          <Alert type="warning" title="Important disclaimer">
            {result.data.disclaimer}
          </Alert>

          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Market Brief: {result.meta?.countryName}
            </h3>
            <CopyButton text={briefText} label="Brief" />
          </div>

          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">🗺️ Market Overview</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{result.data.overview}</p>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Section title="Potential Opportunities" icon="🚀" items={result.data.opportunities} />
            <Section title="Customer Segments" icon="👥" items={result.data.customerSegments} />
            <Section title="Cultural Considerations" icon="🎌" items={result.data.culturalConsiderations} />
            <Section title="Market Challenges" icon="⚠️" items={result.data.challenges} />
          </div>

          <Section title="Competitor Research Suggestions" icon="🔎" items={result.data.competitorResearchSuggestions} />
          <Section title="Recommended Next Steps" icon="📋" items={result.data.nextSteps} />
        </div>
      )}

      {!result && !loading && !error && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-5xl mb-4">🌍</span>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Select your product and target country to generate a market brief.</p>
        </div>
      )}
    </div>
  );
}
