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
import { FormField, Input, Textarea } from '../components/forms/FormField.jsx';
import { SelectField } from '../components/forms/SelectField.jsx';

const BUYER_TYPES = [
  'Wholesale importer', 'Boutique retailer', 'Department store buyer',
  'Online marketplace seller', 'Interior design studio', 'Museum/gallery gift shop',
  'Fair trade organization', 'Luxury brand buyer',
];

const TONES = ['Professional and warm', 'Formal', 'Friendly and casual', 'Concise and direct'];

export default function BuyerOutreach() {
  const { health } = useHealth();
  const { generate, loading, error, result } = useGenerate(api.generateOutreach);

  const [countries, setCountries] = useState([]);
  const [form, setForm] = useState({
    productName: '', productDescription: '', targetCountry: '', buyerType: '', preferredTone: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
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
    if (form.productDescription.trim().length < 10) errs.productDescription = 'Description must be at least 10 characters.';
    if (!form.targetCountry) errs.targetCountry = 'Please select a target country.';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    generate(form);
  }

  function downloadEmail() {
    if (!result) return;
    const content = `Subject: ${result.subject}\n\n${result.body}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `buyer-outreach-${form.productName.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">✉️ Buyer Outreach Generator</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Generate professional cold-outreach emails for international buyers in seconds.
        </p>
      </div>

      {!health?.configured && <ConfigNotice />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input form */}
        <Card>
          <CardHeader title="Outreach Details" subtitle="Tell us about your product and target buyer" icon="✍️" />
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Product Name" id="productName" required error={errors.productName}>
              <Input id="productName" value={form.productName} onChange={set('productName')} placeholder="e.g. Hand-block Printed Cotton Sarees" maxLength={100} />
            </FormField>

            <FormField label="Product Description" id="productDescription" required error={errors.productDescription} hint="What it is, what makes it unique, materials">
              <Textarea id="productDescription" value={form.productDescription} onChange={set('productDescription')} placeholder="Describe your product, its unique qualities, and origin story..." rows={4} maxLength={600} />
            </FormField>

            <FormField label="Target Country" id="targetCountry" required error={errors.targetCountry}>
              <SelectField id="targetCountry" value={form.targetCountry} onChange={set('targetCountry')} placeholder="Select destination country">
                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </SelectField>
            </FormField>

            <FormField label="Buyer Type" id="buyerType" hint="Optional — helps personalize the email">
              <SelectField id="buyerType" value={form.buyerType} onChange={set('buyerType')} placeholder="Select buyer type (optional)">
                {BUYER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </SelectField>
            </FormField>

            <FormField label="Preferred Tone" id="preferredTone" hint="Optional">
              <SelectField id="preferredTone" value={form.preferredTone} onChange={set('preferredTone')} placeholder="Select tone (optional)">
                {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
              </SelectField>
            </FormField>

            <Button type="submit" loading={loading} disabled={!health?.configured} className="w-full mt-2">
              {loading ? 'Writing email…' : '✉️ Generate Outreach Email'}
            </Button>
          </form>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          {loading && <Spinner label="Composing your outreach email…" />}
          {error && <Alert type="error" title="Generation failed">{error}</Alert>}

          {result && (
            <>
              {/* Subject line */}
              <Card>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Email Subject</h3>
                  <CopyButton text={result.subject} label="Subject" />
                </div>
                <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg px-3 py-2">
                  {result.subject}
                </p>
              </Card>

              {/* Introduction */}
              {result.introduction && (
                <Card>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Opening</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300 italic">{result.introduction}</p>
                </Card>
              )}

              {/* Full email body */}
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Email Body</h3>
                  <div className="flex gap-2">
                    <CopyButton text={result.body} label="Body" />
                    <button
                      onClick={downloadEmail}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      📥 Download .txt
                    </button>
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap font-mono">
                  {result.body}
                </div>
              </Card>

              {/* CTA */}
              {result.callToAction && (
                <Card>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Call to Action</h3>
                    <CopyButton text={result.callToAction} label="CTA" />
                  </div>
                  <p className="text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg px-3 py-2">
                    {result.callToAction}
                  </p>
                </Card>
              )}

              {/* Full copy */}
              <div className="flex justify-end">
                <CopyButton
                  text={`Subject: ${result.subject}\n\n${result.body}`}
                  label="Full Email"
                  className="text-sm px-4 py-2"
                />
              </div>
            </>
          )}

          {!result && !loading && !error && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="text-5xl mb-4">✉️</span>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Fill in the details and generate a personalized buyer outreach email.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
