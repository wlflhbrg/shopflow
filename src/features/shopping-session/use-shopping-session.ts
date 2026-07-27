import { useEffect, useMemo, useRef, useState } from 'react';

import {
  buildShoppingSession,
  getDerivedShoppingSessionStatus,
  getFirstIncompleteSessionSectionId,
  getFirstSessionSectionId,
  resolveValidCurrentSectionId,
} from '@/src/features/shopping-session/shopping-session-service';
import type { ShoppingSessionStatus, ShoppingSessionViewModel } from '@/src/features/shopping-session/shopping-session-types';
import type { ShoppingListViewMode } from '@/src/features/shopping-lists/view-mode/shopping-list-view-mode';

interface UseShoppingSessionResult<TItem> {
  session: ShoppingSessionViewModel<TItem>;
  status: ShoppingSessionStatus;
  currentSectionId: string | null;
  goToPreviousSection(): void;
  goToNextSection(): void;
  goToSection(sectionId: string): void;
  resetSession(): void;
}

export function useShoppingSession<T extends { checked: boolean }>(
  groups: {
    section: {
      id: string;
      name: string;
      sortOrder: number;
    };
    items: T[];
  }[],
  viewMode: ShoppingListViewMode
): UseShoppingSessionResult<T> {
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [status, setStatus] = useState<ShoppingSessionStatus>('active');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousSectionCompletionRef = useRef<boolean | null>(null);
  const lastSectionIdRef = useRef<string | null>(null);
  const groupsRef = useRef(groups);
  const currentSectionIdRef = useRef<string | null>(null);
  const viewModeRef = useRef(viewMode);
  const statusRef = useRef<ShoppingSessionStatus>('active');

  useEffect(() => {
    groupsRef.current = groups;
  }, [groups]);

  useEffect(() => {
    currentSectionIdRef.current = currentSectionId;
  }, [currentSectionId]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  const session = useMemo(() => buildShoppingSession(groups, currentSectionId), [groups, currentSectionId]);

  const clearPendingAdvance = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const applyStatus = (nextStatus: ShoppingSessionStatus) => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  };

  const syncStatusFromSession = (nextSession: ShoppingSessionViewModel<T>) => {
    if (viewModeRef.current !== 'shopping') {
      return;
    }

    const nextStatus = getDerivedShoppingSessionStatus(nextSession);
    applyStatus(nextStatus);
  };

  useEffect(() => {
    return () => {
      clearPendingAdvance();
    };
  }, []);

  useEffect(() => {
    if (viewMode !== 'shopping') {
      clearPendingAdvance();
      previousSectionCompletionRef.current = null;
      lastSectionIdRef.current = null;
      applyStatus('active');
      return;
    }

    const nextSectionId = resolveValidCurrentSectionId(groups, currentSectionId);
    if (nextSectionId !== currentSectionId) {
      setCurrentSectionId(nextSectionId);
      return;
    }

    if (!currentSectionId) {
      const firstSectionId = getFirstIncompleteSessionSectionId(groups) ?? getFirstSessionSectionId(groups);
      if (firstSectionId) {
        setCurrentSectionId(firstSectionId);
      }
      return;
    }

    if (!session.currentSection) {
      clearPendingAdvance();
      previousSectionCompletionRef.current = null;
      lastSectionIdRef.current = currentSectionId;
      applyStatus('active');
      return;
    }

    if (session.progress.remainingItemCount === 0) {
      clearPendingAdvance();
      previousSectionCompletionRef.current = null;
      lastSectionIdRef.current = currentSectionId;
      applyStatus('finished');
      return;
    }

    const currentSectionComplete = session.currentSection.isCompleted;

    if (currentSectionId !== lastSectionIdRef.current) {
      lastSectionIdRef.current = currentSectionId;
      previousSectionCompletionRef.current = null;
    }

    if (!currentSectionComplete) {
      clearPendingAdvance();
      previousSectionCompletionRef.current = false;
      applyStatus('active');
      return;
    }

    const shouldTransitionToCompleted = previousSectionCompletionRef.current === false;

    if (shouldTransitionToCompleted) {
      previousSectionCompletionRef.current = true;
      applyStatus('sectionCompleted');

      if (session.nextSection?.sectionId) {
        clearPendingAdvance();
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          if (viewModeRef.current !== 'shopping') {
            return;
          }

          const latestSession = buildShoppingSession(groupsRef.current, currentSectionIdRef.current);
          if (latestSession.progress.remainingItemCount === 0) {
            previousSectionCompletionRef.current = null;
            lastSectionIdRef.current = currentSectionIdRef.current;
            applyStatus('finished');
            return;
          }

          const nextSectionId = latestSession.nextSection?.sectionId ?? null;
          if (!latestSession.currentSection?.isCompleted || !nextSectionId) {
            previousSectionCompletionRef.current = null;
            lastSectionIdRef.current = currentSectionIdRef.current;
            applyStatus('finished');
            return;
          }

          applyStatus('advancing');
          setCurrentSectionId(nextSectionId);
        }, 700);
      } else {
        previousSectionCompletionRef.current = null;
        lastSectionIdRef.current = currentSectionId;
        applyStatus('finished');
      }
      return;
    }

    previousSectionCompletionRef.current = currentSectionComplete;
  }, [currentSectionId, groups, session.currentSection, session.nextSection, session.progress.remainingItemCount, viewMode]);

  const goToPreviousSection = () => {
    if (viewMode !== 'shopping') {
      return;
    }

    clearPendingAdvance();
    previousSectionCompletionRef.current = null;

    const previousSectionId = session.previousSection?.sectionId ?? null;
    if (previousSectionId) {
      setCurrentSectionId(previousSectionId);
      const nextSession = buildShoppingSession(groups, previousSectionId);
      syncStatusFromSession(nextSession);
    }
  };

  const goToNextSection = () => {
    if (viewMode !== 'shopping') {
      return;
    }

    clearPendingAdvance();
    previousSectionCompletionRef.current = null;

    const nextSectionId = session.nextSection?.sectionId ?? null;
    if (nextSectionId) {
      setCurrentSectionId(nextSectionId);
      const nextSession = buildShoppingSession(groups, nextSectionId);
      syncStatusFromSession(nextSession);
    }
  };

  const goToSection = (sectionId: string) => {
    if (viewMode !== 'shopping') {
      return;
    }

    clearPendingAdvance();
    previousSectionCompletionRef.current = null;

    setCurrentSectionId(sectionId);
    const nextSession = buildShoppingSession(groups, sectionId);
    syncStatusFromSession(nextSession);
  };

  const resetSession = () => {
    clearPendingAdvance();
    previousSectionCompletionRef.current = null;
    const firstSectionId = getFirstIncompleteSessionSectionId(groups) ?? getFirstSessionSectionId(groups);
    setCurrentSectionId(firstSectionId);
    const nextSession = buildShoppingSession(groups, firstSectionId);
    syncStatusFromSession(nextSession);
  };

  return {
    session,
    status,
    currentSectionId,
    goToPreviousSection,
    goToNextSection,
    goToSection,
    resetSession,
  };
}
