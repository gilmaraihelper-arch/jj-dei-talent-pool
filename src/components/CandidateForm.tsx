import { useState, useRef } from 'react';
import {
  Save, ArrowLeft, Plus, Trash2, Upload, FileText, X,
  FileCheck, FileBadge, FileQuestion, FileDown
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import type { Candidate, Attachment } from '@/types';

interface Props {
  candidate: Candidate;
  isNew: boolean;
  onSave: (data: Candidate) => void;
  onCancel: () => void;
  uniqueCompanies: string[];
}

const POSITIONS = ['BP Manager SP', 'Senior Manager SP', 'Senior Manager Mexico', 'Shortlist Manager'];
const COUNTRIES = ['Brasil', 'México', 'Argentina', 'Colômbia', 'Peru', 'Chile', 'Venezuela', 'EUA', 'Outro'];
const ENGLISH_LEVELS = ['', 'C2 - Native', 'C1 - Fluent', 'B2 - Advanced', 'B1 - Intermediate', 'A2 - Basic', 'A1 - Beginner'];
const SPANISH_LEVELS = ['', 'C2 - Native', 'C1 - Fluent', 'B2 - Advanced', 'B1 - Intermediate', 'A2 - Basic', 'A1 - Beginner'];

interface CustomField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'link' | 'number' | 'date';
  value: string;
}

const ATTACHMENT_TYPES: { value: Attachment['type']; label: string; icon: typeof FileText }[] = [
  { value: 'cv', label: 'CV / Resume', icon: FileText },
  { value: 'disc', label: 'DISC Assessment', icon: FileBadge },
  { value: 'assessment', label: 'Technical Assessment', icon: FileCheck },
  { value: 'document', label: 'Document', icon: FileDown },
  { value: 'other', label: 'Other', icon: FileQuestion },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export function CandidateForm({ candidate, isNew, onSave, onCancel }: Props) {
  const [form, setForm] = useState<Candidate>({ ...candidate });
  const [customFields, setCustomFields] = useState<CustomField[]>(() => {
    // Try to load from notes
    const stored = candidate.notes?.match(/--- Custom Fields ---\n([\s\S]*)/);
    if (stored) {
      return stored[1].split('\n').filter(Boolean).map((line) => {
        const [label, ...rest] = line.split(':');
        return { key: `custom_${Date.now()}_${Math.random()}`, label: label.trim(), type: 'text' as const, value: rest.join(':').trim() };
      });
    }
    return [];
  });
  const [showAddField, setShowAddField] = useState(false);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<CustomField['type']>('text');
  const [attachments, setAttachments] = useState<Attachment[]>(candidate.attachments || []);
  const [activeTab, setActiveTab] = useState<'professional' | 'skills' | 'education' | 'compensation' | 'assessment' | 'documents' | 'custom'>('professional');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedAttachType, setSelectedAttachType] = useState<Attachment['type']>('cv');

  const handleChange = (key: keyof Candidate, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    for (const file of files) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        const newAttach: Attachment = {
          id: `att_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          type: selectedAttachType,
          size: file.size,
          dataUrl,
          uploadedAt: new Date().toISOString(),
        };
        setAttachments((prev) => [...prev, newAttach]);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const removeCustomField = (key: string) => setCustomFields((prev) => prev.filter((f) => f.key !== key));
  const updateCustomField = (key: string, value: string) => setCustomFields((prev) => prev.map((f) => (f.key === key ? { ...f, value } : f)));

  const addCustomField = () => {
    if (!newFieldLabel.trim()) return;
    setCustomFields((prev) => [...prev, { key: `custom_${Date.now()}_${Math.random()}`, label: newFieldLabel, type: newFieldType, value: '' }]);
    setNewFieldLabel('');
    setShowAddField(false);
  };

  const handleSubmit = () => {
    const customNotes = customFields.map((f) => `${f.label}: ${f.value}`).join('\n');
    onSave({
      ...form,
      notes: form.notes + (customNotes ? '\n\n--- Custom Fields ---\n' + customNotes : ''),
      attachments,
    });
  };

  const getAttachIcon = (type: Attachment['type']) => {
    const cfg = ATTACHMENT_TYPES.find((t) => t.value === type);
    if (!cfg) return FileQuestion;
    return cfg.icon;
  };

  const tabs = [
    { id: 'professional' as const, label: 'Professional' },
    { id: 'skills' as const, label: 'Skills & Domain' },
    { id: 'education' as const, label: 'Education & Languages' },
    { id: 'compensation' as const, label: 'Compensation' },
    { id: 'assessment' as const, label: 'Assessment' },
    { id: 'documents' as const, label: `Documents (${attachments.length})` },
    { id: 'custom' as const, label: 'Custom Fields' },
  ];

  const renderField = (label: string, key: keyof Candidate, type: 'text' | 'textarea' | 'number' = 'text') => {
    if (type === 'textarea') {
      return (
        <div>
          <Label>{label}</Label>
          <Textarea value={String(form[key] || '')} onChange={(e) => handleChange(key, e.target.value)} rows={2} />
        </div>
      );
    }
    return (
      <div>
        <Label>{label}</Label>
        <Input value={String(form[key] || '')} onChange={(e) => handleChange(key, type === 'number' ? (parseFloat(e.target.value) || 0) : e.target.value)} />
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onCancel}><ArrowLeft className="h-5 w-5" /></Button>
          <h1 className="text-2xl font-bold">{isNew ? 'Add Candidate' : 'Edit Candidate'}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={handleSubmit} className="bg-gradient-to-r from-blue-500 to-indigo-600"><Save className="h-4 w-4 mr-1" />{isNew ? 'Create' : 'Save'}</Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div><Label>Full Name *</Label><Input value={form.professional_name} onChange={(e) => handleChange('professional_name', e.target.value)} /></div>
          <div><Label>Target Position *</Label>
            <select value={form.position_target} onChange={(e) => handleChange('position_target', e.target.value)} className="w-full h-10 px-3 rounded-md border">
              {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div><Label>LinkedIn</Label><Input value={form.linkedin} onChange={(e) => handleChange('linkedin', e.target.value)} placeholder="https://linkedin.com/in/..." /></div>
          <div><Label>Current City</Label><Input value={form.current_city} onChange={(e) => handleChange('current_city', e.target.value)} /></div>
          <div><Label>Country</Label>
            <select value={form.country} onChange={(e) => handleChange('country', e.target.value)} className="w-full h-10 px-3 rounded-md border">
              {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div><Label>Willing to Relocate</Label><Input value={form.willing_to_relocate} onChange={(e) => handleChange('willing_to_relocate', e.target.value)} /></div>
        </CardContent>
      </Card>

      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg overflow-x-auto">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab.id ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {activeTab === 'professional' && (
          <Card><CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderField('Current Title', 'current_title')}
            {renderField('Current Company', 'current_company')}
            {renderField('Other Relevant Companies', 'other_relevant_companies')}
            {renderField('Time in Current Role', 'time_in_current_role')}
            {renderField('Total Experience', 'total_experience')}
            {renderField('Real Seniority', 'real_seniority')}
            {renderField('Pharma Industry (Years)', 'pharma_industry_years', 'number')}
            {renderField('Work Model', 'work_model_accepted')}
            {renderField('Availability', 'availability_start')}
          </CardContent></Card>
        )}

        {activeTab === 'skills' && (
          <Card><CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderField('Therapeutic Area', 'therapeutic_area')}
            {renderField('Diseases / Pathologies', 'diseases_pathologies', 'textarea')}
            {renderField('High Cost Markets', 'high_cost_markets', 'textarea')}
            {renderField('Advanced Analytics', 'advanced_analytics', 'textarea')}
            {renderField('AI / ML Experience', 'ai_ml_experience', 'textarea')}
            {renderField('Forecasting', 'forecasting_experience', 'textarea')}
            {renderField('Data to Strategic Insights', 'data_to_strategic_insights', 'textarea')}
            {renderField('Regional Experience', 'regional_experience')}
            {renderField('LATAM Countries', 'latam_countries', 'textarea')}
            {renderField('Senior Stakeholder Exp.', 'senior_stakeholder_experience', 'textarea')}
            {renderField('Strategic Influence', 'strategic_influence_degree')}
          </CardContent></Card>
        )}

        {activeTab === 'education' && (
          <Card><CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderField('Undergraduate Degree', 'undergraduate_degree')}
            {renderField('Postgraduate', 'postgraduate')}
            {renderField('Institution', 'education_institution')}
            {renderField('Graduation Year', 'graduation_year', 'number')}
            <div><Label>English Level</Label>
              <select value={form.english_level} onChange={(e) => handleChange('english_level', e.target.value)} className="w-full h-10 px-3 rounded-md border">
                {ENGLISH_LEVELS.map((l) => <option key={l} value={l}>{l || '—'}</option>)}
              </select>
            </div>
            <div><Label>Portuguese Level</Label><Input value={form.portuguese_level} onChange={(e) => handleChange('portuguese_level', e.target.value)} /></div>
            <div><Label>Spanish Level</Label>
              <select value={form.spanish_level} onChange={(e) => handleChange('spanish_level', e.target.value)} className="w-full h-10 px-3 rounded-md border">
                {SPANISH_LEVELS.map((l) => <option key={l} value={l}>{l || '—'}</option>)}
              </select>
            </div>
            {renderField('Language Usage', 'language_professional_usage')}
          </CardContent></Card>
        )}

        {activeTab === 'compensation' && (
          <Card><CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderField('Last Compensation', 'last_compensation')}
            {renderField('Salary Expectation', 'salary_expectation')}
            {renderField('Expected Grade', 'expected_grade')}
            <div className="md:col-span-2"><Label>Bonus / PLR Structure</Label><Textarea value={form.bonus_plr_structure} onChange={(e) => handleChange('bonus_plr_structure', e.target.value)} rows={3} /></div>
            <div className="md:col-span-2"><Label>Current Benefits</Label><Textarea value={form.current_benefits} onChange={(e) => handleChange('current_benefits', e.target.value)} rows={3} /></div>
          </CardContent></Card>
        )}

        {activeTab === 'assessment' && (
          <Card><CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><Label>Fit & Challenge</Label><Textarea value={form.fit_challenge} onChange={(e) => handleChange('fit_challenge', e.target.value)} rows={4} /></div>
            <div className="md:col-span-2"><Label>DEI Contribution</Label><Textarea value={form.dei_contribution} onChange={(e) => handleChange('dei_contribution', e.target.value)} rows={4} /></div>
            <div className="md:col-span-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => handleChange('notes', e.target.value)} rows={6} /></div>
          </CardContent></Card>
        )}

        {activeTab === 'documents' && (
          <Card><CardContent className="p-4 space-y-5">
            {/* Upload Section */}
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-blue-300 transition-colors bg-slate-50/50">
              <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
                {ATTACHMENT_TYPES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setSelectedAttachType(t.value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      selectedAttachType === t.value
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'bg-white text-slate-600 border hover:bg-slate-50'
                    }`}
                  >
                    <t.icon className="h-3 w-3" />
                    {t.label}
                  </button>
                ))}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="bg-white">
                <Upload className="h-4 w-4 mr-2" />
                Upload {ATTACHMENT_TYPES.find((t) => t.value === selectedAttachType)?.label}
              </Button>
              <p className="text-xs text-slate-400 mt-2">PDF, DOC, DOCX, XLS, XLSX, JPG, PNG up to 5MB</p>
            </div>

            {/* Files List */}
            {attachments.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-700">Uploaded Files ({attachments.length})</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {attachments.map((att) => {
                    const Icon = getAttachIcon(att.type);
                    const typeLabel = ATTACHMENT_TYPES.find((t) => t.value === att.type)?.label || 'File';
                    return (
                      <div key={att.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg group hover:bg-blue-50 transition-colors">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{att.name}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px] bg-white">{typeLabel}</Badge>
                            <span className="text-[10px] text-slate-400">{formatFileSize(att.size)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <a
                            href={att.dataUrl}
                            download={att.name}
                            className="p-1.5 rounded-md hover:bg-white text-slate-400 hover:text-blue-600 transition-colors"
                            title="Download"
                          >
                            <FileDown className="h-4 w-4" />
                          </a>
                          <button
                            onClick={() => removeAttachment(att.id)}
                            className="p-1.5 rounded-md hover:bg-white text-slate-400 hover:text-red-500 transition-colors"
                            title="Remove"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent></Card>
        )}

        {activeTab === 'custom' && (
          <Card><CardContent className="p-4 space-y-4">
            {/* Existing custom fields */}
            {customFields.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-700">Custom Fields ({customFields.length})</h4>
                {customFields.map((field) => (
                  <div key={field.key} className="relative border rounded-lg p-3 bg-slate-50/50">
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-xs text-slate-500 uppercase tracking-wide">{field.label}</Label>
                      <div className="flex items-center gap-1">
                        <Badge variant="outline" className="text-[10px]">{field.type}</Badge>
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-600" onClick={() => removeCustomField(field.key)}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    </div>
                    {field.type === 'textarea' ? (
                      <Textarea value={field.value} onChange={(e) => updateCustomField(field.key, e.target.value)} rows={2} />
                    ) : field.type === 'link' ? (
                      <Input value={field.value} onChange={(e) => updateCustomField(field.key, e.target.value)} type="url" placeholder="https://..." />
                    ) : field.type === 'number' ? (
                      <Input value={field.value} onChange={(e) => updateCustomField(field.key, e.target.value)} type="number" />
                    ) : field.type === 'date' ? (
                      <Input value={field.value} onChange={(e) => updateCustomField(field.key, e.target.value)} type="date" />
                    ) : (
                      <Input value={field.value} onChange={(e) => updateCustomField(field.key, e.target.value)} />
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add new field */}
            {showAddField ? (
              <div className="border-2 border-blue-200 rounded-xl p-4 space-y-3 bg-blue-50/30">
                <h4 className="font-semibold text-blue-800">Add New Field</h4>
                <div><Label>Field Name</Label><Input value={newFieldLabel} onChange={(e) => setNewFieldLabel(e.target.value)} placeholder="e.g., Performance Review, Certifications, etc." /></div>
                <div><Label>Field Type</Label>
                  <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value as any)} className="w-full h-10 px-3 rounded-md border">
                    <option value="text">Text</option>
                    <option value="textarea">Text Area</option>
                    <option value="link">Link (URL)</option>
                    <option value="number">Number</option>
                    <option value="date">Date</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowAddField(false)}>Cancel</Button>
                  <Button onClick={addCustomField} disabled={!newFieldLabel.trim()}><Plus className="h-4 w-4 mr-1" />Add Field</Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" className="w-full border-dashed" onClick={() => setShowAddField(true)}><Plus className="h-4 w-4 mr-1" />Add Custom Field</Button>
            )}
          </CardContent></Card>
        )}
      </div>
    </div>
  );
}
