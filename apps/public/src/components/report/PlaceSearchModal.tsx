import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Modal } from '../common/Modal.js';
import type { CampusPlace } from '@yctalert/contracts';
import { fetchCampusPlaces, CampusPlacesServiceError } from '../../services/campusPlacesService.js';
import { Search, MapPin, Check, Loader2, AlertCircle } from 'lucide-react';

interface PlaceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlaceId: string | null;
  onSelectPlace: (place: CampusPlace) => void;
  onDescribeManually?: () => void;
}

export function getMatchedAlias(place: CampusPlace, query: string): string | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  // If the official name itself matches the query, do NOT show alias indicator
  if (place.name.toLowerCase().includes(q)) {
    return null;
  }
  if (place.aliases && place.aliases.length > 0) {
    const match = place.aliases.find((a) => a.toLowerCase().includes(q));
    return match || null;
  }
  return null;
}

export const PlaceSearchModal: React.FC<PlaceSearchModalProps> = ({
  isOpen,
  onClose,
  selectedPlaceId,
  onSelectPlace,
  onDescribeManually,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [places, setPlaces] = useState<CampusPlace[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const activeControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const loadPlaces = useCallback(async (query: string) => {
    if (activeControllerRef.current) {
      activeControllerRef.current.abort();
    }
    const controller = new AbortController();
    activeControllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    setIsUnavailable(false);

    try {
      let response;
      try {
        response = await fetchCampusPlaces({
          q: query.trim() || undefined,
          limit: 100,
          signal: controller.signal,
        });
      } catch (firstErr: unknown) {
        if (firstErr instanceof Error && firstErr.name === 'AbortError') {
          throw firstErr;
        }
        // Single bounded retry after 2s to absorb Render free-tier cold starts
        await new Promise((resolve) => setTimeout(resolve, 2000));
        if (controller.signal.aborted) return;
        response = await fetchCampusPlaces({
          q: query.trim() || undefined,
          limit: 100,
          signal: controller.signal,
        });
      }

      if (!controller.signal.aborted) {
        setPlaces(response.places);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      if (err instanceof CampusPlacesServiceError) {
        if (err.isUnavailable) {
          setIsUnavailable(true);
        } else {
          setError(err.message);
        }
      } else {
        setError('Unable to load campus locations. Please try again.');
      }
    } finally {
      if (activeControllerRef.current === controller) {
        setIsLoading(false);
        activeControllerRef.current = null;
      }
    }
  }, []);

  // Fetch places on modal open or when search query changes (debounced 300ms)
  useEffect(() => {
    if (!isOpen) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (activeControllerRef.current) {
        activeControllerRef.current.abort();
      }
      return;
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      loadPlaces(searchQuery);
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [isOpen, searchQuery, loadPlaces]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Select Campus Location"
      titleId="place-search-title"
    >
      <div className="space-y-4">
        {/* Offline / Unavailable Fallback Banner */}
        {isUnavailable && (
          <div className="bg-amber-50/70 border border-amber-200 border-l-[3px] border-l-amber-600 rounded-lg p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5 flex-1">
              <p className="font-semibold text-amber-900">
                Campus places catalogue is temporarily offline or synchronizing.
              </p>
              <p className="text-amber-800">
                Emergency reporting is never blocked. You can describe your location manually instead.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDescribeManually?.();
                }}
                className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[var(--color-accent)] underline hover:text-[var(--color-accent-hover)] cursor-pointer"
              >
                Describe location manually &rarr;
              </button>
            </div>
          </div>
        )}

        {/* General Error Banner */}
        {error && !isUnavailable && (
          <div role="alert" className="bg-rose-50/70 border border-rose-200 border-l-[3px] border-l-rose-600 rounded-lg p-3 text-xs text-rose-900 flex items-center justify-between gap-2">
            <div className="flex items-start gap-2 flex-1">
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{error}</p>
            </div>
            <button
              type="button"
              onClick={() => loadPlaces(searchQuery)}
              className="min-h-[44px] px-3 text-xs font-semibold text-rose-800 hover:bg-rose-100 rounded-lg shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <label htmlFor="campus-place-search" className="sr-only">
            Search campus buildings or landmarks
          </label>
          <Search
            className="w-4 h-4 text-[var(--color-text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="campus-place-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by building name or facility..."
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] rounded-lg text-sm text-[var(--color-text-heading)] placeholder:text-[var(--color-text-secondary)] focus:bg-[var(--color-bg-surface)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] focus-visible:outline-hidden transition-colors"
          />
          {isLoading && (
            <Loader2
              className="w-4 h-4 text-[var(--color-accent)] absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin"
              aria-hidden="true"
            />
          )}
        </div>

        {/* Place List */}
        <div
          role="listbox"
          aria-label="Campus Places"
          className="divide-y divide-[var(--color-border-subtle)] max-h-64 overflow-y-auto rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]"
        >
          {isLoading && places.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--color-text-secondary)] flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 text-[var(--color-accent)] animate-spin" aria-hidden="true" />
              <span>Loading campus locations...</span>
            </div>
          ) : places.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--color-text-secondary)]">
              No campus locations found matching &ldquo;{searchQuery}&rdquo;.
              <br />
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDescribeManually?.();
                }}
                className="min-h-[44px] inline-flex items-center text-[var(--color-accent)] font-semibold underline hover:text-[var(--color-accent-hover)] mt-1 cursor-pointer"
              >
                Describe location manually instead
              </button>
            </div>
          ) : (
            places.map((place) => {
              const isSelected = selectedPlaceId === place.id;
              const matchedAlias = getMatchedAlias(place, searchQuery);

              return (
                <button
                  key={place.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelectPlace(place);
                    onClose();
                  }}
                  className={`w-full min-h-[44px] text-left p-3.5 flex items-start justify-between gap-3 transition-colors cursor-pointer focus-visible:bg-[var(--color-bg-accent-subtle)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] focus-visible:outline-hidden ${
                    isSelected ? 'bg-[var(--color-bg-accent-subtle)]' : 'hover:bg-[var(--color-bg-subtle)]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[var(--color-text-heading)] leading-snug">
                        {place.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block text-[11px] text-[var(--color-accent)] font-medium bg-[var(--color-bg-accent-subtle)] border border-[var(--color-accent)]/20 px-2 py-0.5 rounded-md">
                          {place.category_name}
                        </span>
                        {place.verification_state !== 'VERIFIED' && (
                          <span className="inline-block text-[11px] text-[var(--color-text-secondary)] font-medium bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] px-2 py-0.5 rounded-md">
                            Unverified
                          </span>
                        )}
                        {matchedAlias && (
                          <span className="inline-block text-[11px] text-[var(--color-text-secondary)] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] px-2 py-0.5 rounded-md">
                            Alias: &ldquo;{matchedAlias}&rdquo;
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 text-[var(--color-accent)] shrink-0 mt-1 stroke-[2.5]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};
