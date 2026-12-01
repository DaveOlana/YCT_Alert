import React, { useState } from 'react';
import type { ReportFormData } from '../../types/reportForm.js';
import type { SubmissionError } from '../../services/reportSubmissionService.js';
import { CATEGORY_CATALOGUE } from '@yctalert/contracts';
import { Button } from '../common/Button.js';
import { Modal } from '../common/Modal.js';
import {
  AlertTriangle,
  Building2,
  Navigation,
  FileText,
  Image as ImageIcon,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  ChevronDown,
  Send,
  Loader2,
  WifiOff,
} from 'lucide-react';

interface LocalReviewScreenProps {
  formData: ReportFormData;
  onEdit: () => void;
  onReset: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submissionError: SubmissionError | null;
  onRetry: () => void;
}

export const LocalReviewScreen: React.FC<LocalReviewScreenProps> = ({
  formData,
  onEdit,
  onReset,
  onSubmit,
  isSubmitting,
  submissionError,
  onRetry,
}) => {
  const [showPhotoNoticeModal, setShowPhotoNoticeModal] = useState(false);
  const categoryMeta = formData.category_code ? CATEGORY_CATALOGUE[formData.category_code] : null;

  const formattedCapturedTime = formData.incident_location.captured_at
    ? new Date(formData.incident_location.captured_at).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short',
      })
    : null;

  const handleSubmitAttempt = () => {
    if (formData.photo) {
      setShowPhotoNoticeModal(true);
    } else {
      onSubmit();
    }
  };

  const handleConfirmWithoutPhoto = () => {
    setShowPhotoNoticeModal(false);
    onSubmit();
  };

  return (
    <div className="space-y-6">
      {/* Review Banner */}
      <div
        role="status"
        className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] border-l-[3px] border-l-[var(--color-accent)] rounded-xl p-4 sm:p-5 space-y-1.5"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
          <h2 className="text-[15px] sm:text-base font-semibold tracking-[-0.01em] text-[var(--color-text-heading)]">
            Review Your Report Before Submitting
          </h2>
        </div>
        <p className="text-xs sm:text-[13px] text-[var(--color-text-secondary)] leading-relaxed pl-7">
          Please confirm your report details below. Upon submission, Campus Safety receives your
          report and generates a tracking reference number.
        </p>
      </div>

      {/* Network Uncertain / Error Banner */}
      {submissionError && (
        <div
          role="alert"
          className="bg-amber-50/70 border border-amber-200 border-l-[3px] border-l-amber-600 rounded-xl p-4 sm:p-5 text-amber-950 space-y-3"
        >
          <div className="flex items-center gap-2.5">
            {submissionError.isNetworkUncertain ? (
              <WifiOff className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
            )}
            <h3 className="text-sm font-semibold text-amber-900">
              {submissionError.isNetworkUncertain
                ? 'Network Connection Interrupted (Status Uncertain)'
                : 'Submission Could Not Be Completed'}
            </h3>
          </div>
          <p className="text-xs sm:text-[13px] text-amber-900 leading-relaxed">
            {submissionError.message}
          </p>
          {submissionError.isNetworkUncertain && (
            <div className="pt-1">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={onRetry}
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
                    <span>Retrying with Original Key...</span>
                  </>
                ) : (
                  <span>Retry Submission Safely</span>
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Grouped Summary Sheet */}
      <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-xl divide-y divide-[var(--color-border-subtle)]">
        <div className="px-5 py-4 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-[var(--color-text-heading)]">
            Report Summary
          </h3>
          <span className="text-[11px] font-medium bg-[var(--color-bg-accent-subtle)] text-[var(--color-accent)] border border-[var(--color-accent)]/20 px-2 py-0.5 rounded-md">
            Ready to submit
          </span>
        </div>

        {/* Category Row */}
        <div className="p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">Category</p>
            <p className="text-sm font-semibold text-[var(--color-text-heading)] mt-0.5">
              {categoryMeta?.label ?? 'None'}
            </p>
          </div>
          {categoryMeta && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] text-[var(--color-text-heading)]">
              {categoryMeta.urgencyLevel} Priority
            </span>
          )}
        </div>

        {/* Location Row */}
        <div className="p-5 space-y-3">
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">Incident Location</p>
          <div className="space-y-2.5 text-xs">
            {formData.incident_location.place_name_snapshot && (
              <div className="flex items-start gap-2.5 text-[var(--color-text-heading)]">
                <Building2 className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-medium text-[var(--color-text-secondary)] block">
                    Campus Building or Area
                  </span>
                  <span className="text-sm font-medium mt-0.5 block">
                    {formData.incident_location.place_name_snapshot}
                  </span>
                </div>
              </div>
            )}

            {formData.incident_location.latitude && formData.incident_location.longitude && (
              <div className="p-3 bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg text-[var(--color-text-heading)] space-y-2">
                <div className="flex items-start gap-2.5">
                  <Navigation
                    className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <span className="font-semibold block">Device location captured</span>
                    <p className="text-[var(--color-text-secondary)] text-xs leading-relaxed">
                      Estimated accuracy: ±{Math.round(formData.incident_location.accuracy ?? 0)}{' '}
                      metres
                    </p>
                  </div>
                </div>

                <details className="group border-t border-[var(--color-border-subtle)] pt-1.5 text-xs">
                  <summary className="cursor-pointer min-h-[44px] list-none flex items-center justify-between text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)] font-medium select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] rounded-lg">
                    <span>Technical coordinates &amp; timestamp</span>
                    <ChevronDown
                      className="w-4 h-4 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="mt-1 p-2.5 bg-[var(--color-bg-surface)] rounded-lg space-y-1 font-mono text-xs text-[var(--color-text-heading)] border border-[var(--color-border-subtle)]">
                    <div className="flex justify-between">
                      <span className="text-[var(--color-text-secondary)]">Latitude</span>
                      <span>{formData.incident_location.latitude.toFixed(5)}°</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--color-text-secondary)]">Longitude</span>
                      <span>{formData.incident_location.longitude.toFixed(5)}°</span>
                    </div>
                    {formattedCapturedTime && (
                      <div className="flex justify-between">
                        <span className="text-[var(--color-text-secondary)]">Captured</span>
                        <span>{formattedCapturedTime}</span>
                      </div>
                    )}
                  </div>
                </details>
              </div>
            )}

            {formData.incident_location.landmark_description && (
              <div className="flex items-start gap-2.5 text-[var(--color-text-heading)]">
                <FileText className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-medium text-[var(--color-text-secondary)] block">
                    Nearby Landmark
                  </span>
                  <span className="text-sm mt-0.5 block">
                    {formData.incident_location.landmark_description}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Description Row */}
        <div className="p-5 space-y-1.5">
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">
            Incident Description
          </p>
          <p className="text-sm text-[var(--color-text-heading)] leading-relaxed whitespace-pre-wrap">
            {formData.description}
          </p>
        </div>

        {/* Photograph Row */}
        {formData.photo && (
          <div className="p-5 space-y-2">
            <p className="text-xs font-medium text-[var(--color-text-secondary)]">
              Selected Photograph
            </p>
            <div className="flex items-center gap-3 p-3 bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg">
              {formData.photo.previewUrl ? (
                <img
                  src={formData.photo.previewUrl}
                  alt="Incident photograph thumbnail"
                  className="w-12 h-12 object-cover rounded-md border border-[var(--color-border-subtle)]"
                />
              ) : (
                <ImageIcon className="w-7 h-7 text-[var(--color-text-secondary)]" aria-hidden="true" />
              )}
              <div className="text-xs space-y-0.5 overflow-hidden">
                <p className="font-semibold text-[var(--color-text-heading)] truncate">
                  {formData.photo.name}
                </p>
                <p className="text-amber-800 font-medium">
                  Note: Photo binary upload is scheduled for Ticket S3.1
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Primary Action Buttons */}
      <div className="space-y-3">
        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={handleSubmitAttempt}
          disabled={isSubmitting}
          className="w-full justify-center"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" />
              <span>Submitting Report...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" aria-hidden="true" />
              <span>Submit Report</span>
            </>
          )}
        </Button>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={onEdit}
            disabled={isSubmitting}
            className="flex-1 justify-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            <span>Edit Report</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onReset}
            disabled={isSubmitting}
            className="flex-1 justify-center"
          >
            <RotateCcw className="w-4 h-4 mr-2" aria-hidden="true" />
            <span>Reset Form</span>
          </Button>
        </div>
      </div>

      {/* S3 Photo Upload Confirmation Modal */}
      <Modal
        isOpen={showPhotoNoticeModal}
        onClose={() => setShowPhotoNoticeModal(false)}
        title="Photo Attachment Notice (Ticket S3.1)"
      >
        <div className="space-y-4 text-xs sm:text-sm text-[var(--color-text-primary)]">
          <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg text-amber-900 leading-relaxed">
            <p className="font-semibold mb-1">Server Photo Storage Deferred to Ticket S3.1</p>
            <p>
              Binary photo uploads are not enabled in this build. If you submit now, your report
              will be recorded with your category, location details, and narrative, but the photo
              will <strong>not</strong> be transmitted or stored on the server.
            </p>
          </div>

          <p className="text-[var(--color-text-secondary)]">
            Would you like to submit your report without attaching the photograph, or return to
            edit?
          </p>

          <div className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPhotoNoticeModal(false)}
              className="flex-1 justify-center"
            >
              Cancel &amp; Keep Photo
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmWithoutPhoto}
              className="flex-1 justify-center"
            >
              Submit Without Photo
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
