'use client';
// Every dashboard form is described by a list of fields and drawn by this one component.
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, useTransition } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { Result } from '@/app/admin/actions';
import { uploadImage } from '@/app/admin/actions';
import { RichText } from './RichText';

export type Field = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'code' | 'html' | 'image' | 'toggle' | 'select' | 'datetime' | 'password' | 'list' | 'group' | 'searchPreview';
  help?: string;
  rows?: number;
  goal?: number;
  options?: { value: string; label: string }[];
  fields?: Field[];
  itemName?: string;
  path?: string;
  /** Show this field only when another field has one of these values. */
  when?: [key: string, values: string[]];
  /** A list whose items cannot be added or removed, only moved and switched on or off: id to name. */
  fixed?: Record<string, string>;
};
type Value = Record<string, any>;

export function FieldsForm({ fields, value, action, button = 'Save changes', reset = false }: {
  fields: Field[]; value: Value; action: (v: any) => Promise<Result>; button?: string; reset?: boolean;
}) {
  const [data, setData] = useState<Value>(value);
  const [dirty, setDirty] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, start] = useTransition();
  const router = useRouter();

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const change = (v: Value) => { setData(v); setDirty(true); setNote(null); };
  const save = () => start(async () => {
    try {
      const r = await action(data);
      if (!r.ok) return setNote({ ok: false, text: r.error });
      setDirty(false);
      setNote({ ok: true, text: r.message ?? 'Changes saved.' });
      if (reset) setData(value);
      if (r.goto) router.push(r.goto);
      else router.refresh();
    } catch {
      setNote({ ok: false, text: 'The changes were not saved. Check your connection and try again.' });
    }
  });

  return (
    <form className="fields" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <Fields fields={fields} value={data} onChange={change} />
      <div className="save-bar">
        <button className="abtn abtn-main" disabled={busy}>{busy ? 'Saving…' : button}</button>
        <span role="status" className={note ? (note.ok ? 'note-ok' : 'note-bad') : ''}>{note?.text ?? (dirty ? 'You have unsaved changes.' : '')}</span>
      </div>
    </form>
  );
}

function Fields({ fields, value, onChange }: { fields: Field[]; value: Value; onChange: (v: Value) => void }) {
  return <>{fields.filter((f) => !f.when || f.when[1].includes(value[f.when[0]] ?? '')).map((f) => <FieldRow key={f.key} field={f} all={value} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />)}</>;
}

function FieldRow({ field: f, value, all, onChange }: { field: Field; value: any; all: Value; onChange: (v: any) => void }) {
  const id = useId();
  const help = f.help && <small id={`${id}-h`}>{f.help}</small>;
  const common = { id, 'aria-describedby': f.help ? `${id}-h` : undefined };

  if (f.type === 'group') return <fieldset className="group"><legend>{f.label}</legend>{help}<Fields fields={f.fields!} value={value ?? {}} onChange={onChange} /></fieldset>;
  if (f.type === 'list') return <ListField field={f} value={Array.isArray(value) ? value : []} onChange={onChange} />;
  if (f.type === 'searchPreview') return <SearchPreview all={all} path={f.path ?? '/'} />;
  if (f.type === 'toggle')
    return <div className="field"><label className="toggle"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} {...common} /> {f.label}</label>{help}</div>;
  if (f.type === 'html') return <div className="field"><span className="label">{f.label}</span>{help}<RichText value={value ?? ''} onChange={onChange} label={f.label} /></div>;
  if (f.type === 'image') return <ImageField field={f} value={value ?? ''} onChange={onChange} />;

  const n = String(value ?? '').length;
  return (
    <div className="field">
      <label htmlFor={id}>{f.label}{f.goal && <span className={n > f.goal ? 'count over' : 'count'}>{n} of about {f.goal}</span>}</label>
      {f.type === 'textarea' || f.type === 'code' ? (
        <textarea {...common} rows={f.rows ?? 3} className={f.type === 'code' ? 'code' : ''} spellCheck={f.type !== 'code'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      ) : f.type === 'select' ? (
        <select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
      ) : f.type === 'datetime' ? (
        <DateField id={id} value={value} onChange={onChange} />
      ) : (
        <input {...common} type={f.type === 'password' ? 'password' : 'text'} autoComplete={f.type === 'password' ? 'new-password' : 'off'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      )}
      {help}
    </div>
  );
}

/** Shows the stored UTC time in the visitor's own time zone, after the page has loaded. */
function DateField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [local, setLocal] = useState('');
  useEffect(() => {
    const d = new Date(value);
    if (!isNaN(+d)) setLocal(new Date(+d - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 16));
  }, [value]);
  return <input id={id} type="datetime-local" value={local} onChange={(e) => { setLocal(e.target.value); const d = new Date(e.target.value); if (!isNaN(+d)) onChange(d.toISOString()); }} />;
}

function ListField({ field: f, value, onChange }: { field: Field; value: any[]; onChange: (v: any[]) => void }) {
  const name = f.itemName ?? 'item';
  const move = (i: number, by: number) => { const v = [...value]; [v[i], v[i + by]] = [v[i + by], v[i]]; onChange(v); };
  return (
    <fieldset className="list">
      <legend>{f.label}</legend>
      {f.help && <small>{f.help}</small>}
      {value.map((item, i) => (
        <div className="list-item" key={i}>
          {f.fixed ? <label className="toggle list-fixed"><input type="checkbox" checked={item.show !== false} onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, show: e.target.checked } : x)))} /> {f.fixed[item.id] ?? item.id}</label>
            : <div className="list-fields"><Fields fields={f.fields!} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} /></div>}
          <div className="list-tools">
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${name} ${i + 1} up`}><ArrowUp size={17} /></button>
            <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${name} ${i + 1} down`}><ArrowDown size={17} /></button>
            {!f.fixed && <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove ${name} ${i + 1}`}><Trash2 size={17} /></button>}
          </div>
        </div>
      ))}
      {!f.fixed && <button type="button" className="abtn" onClick={() => onChange([...value, {}])}><Plus size={17} /> Add {name}</button>}
    </fieldset>
  );
}

export async function pickImage(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) throw new Error('That image is larger than 5 MB. Make it smaller and try again.');
  const form = new FormData();
  form.set('file', file);
  const r = await uploadImage(form);
  if (!r.url) throw new Error(r.error ?? 'The upload did not finish. Try again.');
  return r.url;
}

function ImageField({ field: f, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const [state, setState] = useState('');
  return (
    <div className="field">
      <label htmlFor={id}>{f.label}</label>
      <div className="image-field">
        {value && <img src={value} alt="Current image" className={f.key === 'logo' ? 'on-dark' : ''} />}
        <input id={id} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml,.ico" onChange={async (e) => {
          const input = e.target;
          const file = input.files?.[0];
          if (!file) return;
          setState('Uploading…');
          try { onChange(await pickImage(file)); setState('Uploaded. Save to use it.'); } catch (err) { setState((err as Error).message); }
          input.value = '';
        }} />
        {value && <button type="button" className="abtn" onClick={() => onChange('')}>Remove image</button>}
      </div>
      <small role="status">{state || f.help}</small>
    </div>
  );
}

function SearchPreview({ all, path }: { all: Value; path: string }) {
  return (
    <div className="search-preview" aria-label="Search result preview">
      <span>temeculaautocare.com{path}</span>
      <b>{all.seoTitle || all.title || 'Page title'}</b>
      <p>{all.seoDescription || all.excerpt || all.summary || 'Add a description to control the text shown here.'}</p>
    </div>
  );
}
