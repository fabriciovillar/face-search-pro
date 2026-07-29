"use client";

import Image from "next/image";
import * as React from "react";
import { Star, Trash2, Upload } from "lucide-react";

import { getFileUrl } from "@/lib/api";
import { getErrorMessage } from "@/lib/errors";
import { deletePhoto, setPrimaryPhoto, uploadPhotos } from "@/lib/persons-api";
import type { PersonPhoto } from "@/types/person";
import { Alert, Spinner } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

interface PhotoGalleryProps {
  personId: string;
  photos: PersonPhoto[];
  onChange: (photos: PersonPhoto[]) => void;
}

export function PhotoGallery({ personId, photos, onChange }: PhotoGalleryProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [busyPhotoId, setBusyPhotoId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const newPhotos = await uploadPhotos(personId, files);
      onChange([...photos, ...newPhotos]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleSetPrimary(photoId: string) {
    setBusyPhotoId(photoId);
    setError(null);
    try {
      await setPrimaryPhoto(personId, photoId);
      onChange(photos.map((p) => ({ ...p, is_primary: p.id === photoId })));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyPhotoId(null);
    }
  }

  async function handleDelete(photoId: string) {
    setBusyPhotoId(photoId);
    setError(null);
    try {
      await deletePhoto(personId, photoId);
      const remaining = photos.filter((p) => p.id !== photoId);
      if (photos.find((p) => p.id === photoId)?.is_primary && remaining.length > 0) {
        remaining[0] = { ...remaining[0], is_primary: true };
      }
      onChange(remaining);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyPhotoId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <Alert variant="destructive">{error}</Alert>}

      <div className="flex flex-wrap gap-4">
        {photos.map((photo) => {
          const url = getFileUrl(photo.file_path);
          const busy = busyPhotoId === photo.id;
          return (
            <div
              key={photo.id}
              className="group relative h-32 w-32 overflow-hidden rounded-lg border bg-muted"
            >
              {url && <Image src={url} alt="Fotografía" fill className="object-cover" />}
              {photo.is_primary && (
                <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                  Principal
                </span>
              )}
              <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                {busy ? (
                  <Spinner className="text-white" />
                ) : (
                  <>
                    {!photo.is_primary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(photo.id)}
                        className="rounded-full bg-white/90 p-1.5 hover:bg-white"
                        title="Marcar como principal"
                      >
                        <Star className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(photo.id)}
                      className="rounded-full bg-white/90 p-1.5 hover:bg-white"
                      title="Eliminar"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

        <label className="flex h-32 w-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-muted-foreground hover:bg-accent">
          {uploading ? (
            <Spinner />
          ) : (
            <>
              <Upload className="h-5 w-5" />
              <span className="text-xs">Subir fotos</span>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={handleFilesSelected}
            disabled={uploading}
          />
        </label>
      </div>

      {photos.length === 0 && !uploading && (
        <p className="text-sm text-muted-foreground">Todavía no se han subido fotografías.</p>
      )}
    </div>
  );
}
