'use client';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import { useRef, useState } from 'react';
import { Bold, Code2, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from 'lucide-react';
import { pickImage } from './FieldsForm';

export function RichText({ value, onChange, label }: { value: string; onChange: (html: string) => void; label: string }) {
  const [source, setSource] = useState(false);
  const [error, setError] = useState('');
  const [linking, setLinking] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false } }), Image, TableKit],
    content: value,
    editorProps: { attributes: { 'aria-label': label, role: 'textbox', 'aria-multiline': 'true' } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  });
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: !!e?.isActive('bold'), italic: !!e?.isActive('italic'), h2: !!e?.isActive('heading', { level: 2 }), h3: !!e?.isActive('heading', { level: 3 }),
      ul: !!e?.isActive('bulletList'), ol: !!e?.isActive('orderedList'), quote: !!e?.isActive('blockquote'), link: !!e?.isActive('link'),
    }),
  });
  if (!editor) return <div className="rich"><div className="rich-body" /></div>;
  const c = () => editor.chain().focus();
  const tools: [string, any, () => void, boolean?][] = [
    ['Heading', Heading2, () => c().toggleHeading({ level: 2 }).run(), on?.h2],
    ['Subheading', Heading3, () => c().toggleHeading({ level: 3 }).run(), on?.h3],
    ['Bold', Bold, () => c().toggleBold().run(), on?.bold],
    ['Italic', Italic, () => c().toggleItalic().run(), on?.italic],
    ['Bulleted list', List, () => c().toggleBulletList().run(), on?.ul],
    ['Numbered list', ListOrdered, () => c().toggleOrderedList().run(), on?.ol],
    ['Quote', Quote, () => c().toggleBlockquote().run(), on?.quote],
    ['Link', Link2, () => setLinking(editor.getAttributes('link').href ?? ''), on?.link],
    ['Add image', ImagePlus, () => file.current?.click()],
    ['Undo', Undo2, () => c().undo().run()],
    ['Redo', Redo2, () => c().redo().run()],
  ];
  const applyLink = () => {
    const chain = c().extendMarkRange('link');
    if (linking) chain.setLink({ href: linking }).run(); else chain.unsetLink().run();
    setLinking(null);
  };
  return (
    <div className="rich">
      <div className="rich-tools" role="toolbar" aria-label="Formatting">
        {!source && tools.map(([name, Icon, run, active]) => (
          <button key={name} type="button" title={name} aria-label={name} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={run}><Icon size={18} /></button>
        ))}
        <button type="button" className="rich-source" aria-pressed={source} onClick={() => { if (source) editor.commands.setContent(value); setSource(!source); }}><Code2 size={18} /> {source ? 'Back to editor' : 'Edit HTML'}</button>
      </div>
      {linking !== null && (
        <div className="rich-link">
          <input autoFocus aria-label="Link address" placeholder="/coupon/ or https://…" value={linking} onChange={(e) => setLinking(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') setLinking(null); }} />
          <button type="button" className="abtn" onClick={applyLink}>{linking ? 'Apply link' : 'Remove link'}</button>
          <button type="button" className="abtn" onClick={() => setLinking(null)}>Cancel</button>
        </div>
      )}
      {error && <p className="note-bad" role="alert">{error}</p>}
      {source ? <textarea className="code" rows={18} aria-label={`${label}, HTML`} value={value} onChange={(e) => onChange(e.target.value)} /> : <EditorContent editor={editor} className="rich-body" />}
      <input ref={file} type="file" hidden accept="image/*" onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (!f) return;
        setError('');
        try { c().setImage({ src: await pickImage(f), alt: '' }).run(); } catch (err) { setError((err as Error).message); }
      }} />
    </div>
  );
}
