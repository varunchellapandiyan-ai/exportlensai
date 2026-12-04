import { useState, useEffect } from 'react';
import { useGenerate } from '../hooks/useGenerate.js';
import { useHealth } from '../hooks/useHealth.js';
import { api } from '../services/api.js';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { CopyButton } from '../components/ui/CopyButton.jsx';
import { ConfigNotice } from '../components/ui/ConfigNotice.jsx';
import { FormField, Input, Textarea } from '../components/forms/FormField.jsx';
import { SelectField } from '../components/forms/SelectField.jsx';

const TONES = ['United Kingdom', 'United States', 'Japan', 'Germany', 'Australia', 'United Arab Emirates', 'France', 'Canada', 'Singapore', 'Netherlands', 'South Africa'];

export default function ProductIntelligence() {
  const { health } = useHealth();
  const { generate, loading, error, result } = useGenerate(api.analyzeProduct);

  const [categories, setCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [form, setForm] = useState({
    name: '', category: '', description: '', materials: '', targetCustomer: '', targetCountry: '',
  });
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
    if (!form.name.trim()) errs.name = 'Product name is required.';
    if (!form.category) errs.category = 'Please select a category.';
    if (form.description.trim().length < 10) errs.description = 'Description must be at least 10 characters.';
    if (!form.materials.trim()) errs.materials = 'Materials are required.';
    if (!form.targetCountry) errs.targetCountry = 'Please select a target country.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    // Find country name for display
    const country = countries.find((c) => c.code === form.targetCountry);
    generate({ ...form, targetCountry: country ? country.name : form.targetCountry });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">📦 Product Intelligence</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Generate a professional international product profile for export catalogues and buyer pitches.
        </p>
      </div>

      {!health?.configured && <ConfigNotice />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input form */}
        <Card>
          <CardHeader title="Product Details" subtitle="Fill in your product information" icon="✏️" />
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Product Name" id="name" required error={errors.name}>
              <Input id="name" value={form.name} onChange={set('name')} placeholder="e.g. Hand-woven Pashmina Shawl" maxLength={100} />
            </FormField>

            <FormField label="Category" id="category" required error={errors.category}>
              <SelectField id="category" value={form.category} onChange={set('category')} placeholder="Select a category">
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </SelectField>
            </FormField>

            <FormField label="Product Description" id="description" required error={errors.description} hint="What is it, how is it made, what makes it special?">
              <Textarea id="description" value={form.description} onChange={set('description')} placeholder="Describe your product in detail..." rows={4} maxLength={1000} />
            </FormField>

            <FormField label="Materials Used" id="materials" required error={errors.materials} hint="e.g. Pure Pashmina wool, natural dyes">
              <Input id="materials" value={form.materials} onChange={set('materials')} placeholder="e.g. Handspun cotton, natural indigo dyes" maxLength={300} />
            </FormField>

            <FormField label="Target Customer" id="targetCustomer" error={errors.targetCustomer} hint="Optional — helps tailor the description">
              <Input id="targetCustomer" value={form.targetCustomer} onChange={set('targetCustomer')} placeholder="e.g. Luxury fashion consumers, home décor buyers" maxLength={200} />
            </FormField>

            <FormField label="Target Country" id="targetCountry" required error={errors.targetCountry}>
              <SelectField id="targetCountry" value={form.targetCountry} onChange={set('targetCountry')} placeholder="Select destination country">
                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </SelectField>
            </FormField>

            <Button type="submit" loading={loading} disabled={!health?.configured} className="w-full mt-2">
              {loading ? 'Generating…' : '✨ Generate Product Profile'}
            </Button>
          </form>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          {loading && <Spinner label="Analyzing your product…" />}
          {error && <Alert type="error" title="Generation failed">{error}</Alert>}

          {result && (
            <>
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">International Description</h3>
                  <CopyButton text={result.internationalDescription} label="Description" />
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{result.internationalDescription}</p>
              </Card>

              <Card>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Product Highlights</h3>
                <ul className="space-y-1.5">
                  {result.highlights?.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-indigo-500 mt-0.5">✦</span> {h}
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Market Positioning</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300">{result.positioning}</p>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Customer Segments</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.customerSegments?.map((s, i) => <Badge key={i} variant="primary">{s}</Badge>)}
                  </div>
                </Card>
                <Card>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Keywords</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.keywords?.map((k, i) => <Badge key={i} variant="cyan">{k}</Badge>)}
                  </div>
                </Card>
              </div>

              <Card>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Packaging Considerations</h3>
                <ul className="space-y-1.5">
                  {result.packagingConsiderations?.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="text-emerald-500 mt-0.5">●</span> {p}
                    </li>
                  ))}
                </ul>
              </Card>

              {result.suggestedHsRange && (
                <Card>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Suggested HS Code Range</h3>
                    <Badge variant="warning">AI Suggestion</Badge>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{result.suggestedHsRange}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">⚠️ {result.hsDisclaimer}</p>
                </Card>
              )}
            </>
          )}

          {!result && !loading && !error && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="text-5xl mb-4">📦</span>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Fill in your product details and click Generate.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
