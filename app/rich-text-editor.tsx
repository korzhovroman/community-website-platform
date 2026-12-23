"use client";
import {useEditorialText} from "./editorial-ui-text";

import { EditorContent, useEditor } from "@tiptap/react";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useId, useState, type ReactNode } from "react";
import {
  Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, LoaderCircle,
  Quote, Redo2, RemoveFormatting, Undo2, Unlink,
} from "lucide-react";

type RichTextEditorProps = {
  label?: string;
  translate?: (source:string)=>string;
  disabled?: boolean;
  value: string;
  onChange: (html: string) => void;
  onUploadImage?: (file: File) => Promise<string>;
};

const escapeHtml = (value: string) => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#039;");

const toEditorHtml = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/<\/?[a-z][\s\S]*>/i.test(trimmed)) return trimmed;
  return trimmed.split(/\n\s*\n/).map(paragraph => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`).join("");
};

export function RichTextEditor({ label = "Pełna treść aktualności", value, onChange, onUploadImage, disabled = false,translate:providedTranslate }: RichTextEditorProps) {
  const defaultTranslate=useEditorialText(),t=providedTranslate??defaultTranslate;
  const translatedLabel=t(label);
  const imageInputId = useId();
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: { openOnClick: false, autolink: true, defaultProtocol: "https" } }), ...(onUploadImage ? [Image.configure({ inline: false, allowBase64: false })] : []), Placeholder.configure({ placeholder: `${translatedLabel}…` })],
    content: toEditorHtml(value),
    editorProps: { attributes: { class: "rich-text-surface", "aria-label": translatedLabel } },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : current.getHTML()),
  });

  useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);
  useEffect(() => {
    if (editor && toEditorHtml(value) !== editor.getHTML()) editor.commands.setContent(toEditorHtml(value), { emitUpdate: false });
  }, [editor, value]);

  if (!editor) return <div className="rich-editor-loading">{t("Uruchamianie edytora…")}</div>;

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const href = window.prompt(t("Adres linku"), previous ?? "https://");
    if (href === null) return;
    if (!href.trim()) { editor.chain().focus().extendMarkRange("link").unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim(), target: "_blank", rel: "noopener noreferrer" }).run();
  };

  const insertImage = async (file?: File) => {
    if (!file || !onUploadImage) return;
    setImageUploading(true); setImageError("");
    try {
      const url = await onUploadImage(file);
      editor.chain().focus().setImage({ src: url, alt: file.name }).run();
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Nie udało się dodać obrazu.");
    } finally {
      setImageUploading(false);
    }
  };

  const toolbarButton = (label: string, active: boolean, action: () => void, icon: ReactNode, disabled = false) => (
    <button type="button" aria-label={t(label)} title={t(label)} className={active ? "active" : ""} disabled={disabled} onClick={action}><span aria-hidden="true">{icon}</span></button>
  );

  return <div className="rich-editor">
    <div className="rich-editor-toolbar" role="toolbar" aria-label={t("Formatowanie tekstu")}>
      {toolbarButton("Cofnij", false, () => editor.chain().focus().undo().run(), <Undo2 />, !editor.can().undo())}
      {toolbarButton("Ponów", false, () => editor.chain().focus().redo().run(), <Redo2 />, !editor.can().redo())}
      <span aria-hidden="true" />
      {toolbarButton("Nagłówek 2", editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), <Heading2 />)}
      {toolbarButton("Nagłówek 3", editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), <Heading3 />)}
      {toolbarButton("Pogrubienie", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), <Bold />)}
      {toolbarButton("Kursywa", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), <Italic />)}
      {toolbarButton("Lista punktowana", editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), <List />)}
      {toolbarButton("Lista numerowana", editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), <ListOrdered />)}
      {toolbarButton("Cytat", editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), <Quote />)}
      {onUploadImage && <label htmlFor={imageInputId} className={`rich-editor-image-button ${imageUploading ? "disabled" : ""}`} aria-label={t("Wstaw obraz")} title={t("Wstaw obraz")}><span aria-hidden="true">{imageUploading ? <LoaderCircle className="spin" /> : <ImagePlus />}</span></label>}
      {toolbarButton("Dodaj lub zmień link", editor.isActive("link"), setLink, <Link2 />)}
      {toolbarButton("Usuń link", false, () => editor.chain().focus().unsetLink().run(), <Unlink />, !editor.isActive("link"))}
      {toolbarButton("Wyczyść formatowanie", false, () => editor.chain().focus().clearNodes().unsetAllMarks().run(), <RemoveFormatting />)}
    </div>
    {onUploadImage && <input id={imageInputId} className="rich-editor-file" type="file" aria-label={t("Wstaw obraz")} disabled={imageUploading || disabled} accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif" onChange={event => void insertImage(event.target.files?.[0])} />}
    <EditorContent editor={editor} />
    {imageError && <small className="rich-editor-error" role="alert">{t(imageError)}</small>}
  </div>;
}
