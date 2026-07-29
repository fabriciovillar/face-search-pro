"use client";

import Image from "next/image";
import * as React from "react";
import { Trash2, Upload } from "lucide-react";

import { getFileUrl } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { deleteSignature, uploadSignature } from "@/lib/persons-api";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

interface SignatureUploaderProps {
  personId: string;
  signaturePath: string | null;
  onChange: (signaturePath: string | null) => void;
}

export function SignatureUploader({ personId, signaturePath, onChange }: SignatureUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const person = await uploadSignature(personId, file);
      onChange(person.signature_path);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleDelete() {
    setError(null);
    setLoading(true);
    try {
      await deleteSignature(personId);
      onChange(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const signatureUrl = getFileUrl(signaturePath);

  return (
    <div className="flex flex-col gap-3">
      {error && <Alert variant="destructive">{error}</Alert>}

      {signatureUrl ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative h-24 w-48 overflow-hidden rounded-md border bg-white">
            <Image src={signatureUrl} alt="Firma" fill className="object-contain p-2" />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={loading}
            >
              {loading ? <Spinner /> : "Reemplazar"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleDelete} disabled={loading}>
              <Trash2 className="mr-1 h-4 w-4 text-destructive" /> Eliminar
            </Button>
          </div>
        </div>
      ) : (
        <label
          htmlFor="signature-upload-input"
          className="flex h-24 w-48 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed text-muted-foreground hover:bg-accent"
        >
          {loading ? (
            <Spinner />
          ) : (
            <>
              <Upload className="h-5 w-5" />
              <span className="text-xs">Subir firma</span>
            </>
          )}
        </label>
      )}

      <input
        id="signature-upload-input"
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileSelected}
        disabled={loading}
      />
    </div>
  );
}
