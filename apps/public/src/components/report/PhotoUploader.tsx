import React, { useRef, useEffect } from 'react';
import { Camera, X, Image as ImageIcon, AlertCircle } from 'lucide-react';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface PhotoUploaderProps {
  photo: {
    file: File | null;
    previewUrl: string | null;
    sizeBytes: number | null;
    name: string | null;
  } | null;
  onChange: (
    photo: {
      file: File | null;
      previewUrl: string | null;
      sizeBytes: number | null;
      name: string | null;
    } | null,
  ) => void;
  error?: string;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  photo,
  onChange,
  error: parentError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = React.useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    };
  }, [photo?.previewUrl]);

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setLocalError('Supported image formats: JPEG, PNG, or WebP.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setLocalError('Photo is too large. Maximum size is 5 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    onChange({
      file,
      previewUrl,
      sizeBytes: file.size,
      name: file.name,
    });
  };

  const handleRemovePhoto = () => {
    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }
    onChange(null);
    setLocalError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const activeError = localError || parentError;

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <label
          htmlFor="incident-photo-input"
          className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--color-text-heading)] cursor-pointer"
        >
          3. Incident Photograph{' '}
          <span className="text-xs font-normal text-[var(--color-text-secondary)]">(Optional)</span>
        </label>
        <span className="text-xs text-[var(--color-text-secondary)]">Up to 5 MiB</span>
      </div>

      <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-xl divide-y divide-[var(--color-border-subtle)]">
        <div className="p-4 sm:p-5">
          {photo?.previewUrl ? (
            <div className="flex items-center justify-between gap-3 bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg p-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <img
                  src={photo.previewUrl}
                  alt="Selected incident photograph preview"
                  className="w-14 h-14 object-cover rounded-lg shrink-0 border border-[var(--color-border-subtle)]"
                />
                <div className="overflow-hidden text-xs space-y-1">
                  <p className="font-semibold text-[var(--color-text-heading)] truncate">{photo.name}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--color-text-secondary)] font-mono">
                      {photo.sizeBytes ? (photo.sizeBytes / (1024 * 1024)).toFixed(2) : '0'} MiB
                    </span>
                    <span className="text-[11px] text-emerald-800 font-medium bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                      Validated &le; 5 MiB
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRemovePhoto}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-rose-700 hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] focus-visible:outline-hidden transition-colors cursor-pointer shrink-0"
                aria-label="Remove photo"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div>
              <input
                ref={fileInputRef}
                id="incident-photo-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelected}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center gap-3.5 px-4 py-3.5 border border-dashed border-[var(--color-border-strong)] rounded-lg hover:bg-[var(--color-bg-subtle)] hover:border-[var(--color-accent)]/60 focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] focus-visible:outline-hidden transition-colors cursor-pointer min-h-[68px] text-left"
              >
                <div className="w-10 h-10 bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-[var(--color-accent)] rounded-lg flex items-center justify-center shrink-0">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-sm font-medium text-[var(--color-text-heading)] block">
                    Take photo or choose from device
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    JPEG, PNG, or WebP up to 5 MiB
                  </span>
                </div>
              </button>
            </div>
          )}

          {activeError && (
            <p
              className="text-xs font-medium text-rose-700 flex items-center gap-1.5 mt-3"
              role="alert"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{activeError}</span>
            </p>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 bg-[var(--color-bg-subtle)] rounded-b-xl">
          <p className="text-xs text-[var(--color-text-secondary)] flex items-center gap-2 leading-relaxed">
            <ImageIcon className="w-3.5 h-3.5 text-[var(--color-text-secondary)] shrink-0" aria-hidden="true" />
            <span>
              Photographs remain private and undergo administrator review before any public
              publication.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
