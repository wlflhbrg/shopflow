import type { ShoppingSessionProgress, ShoppingSessionSection, ShoppingSessionStatus, ShoppingSessionViewModel } from '@/src/features/shopping-session/shopping-session-types';

type GroupedSection<TItem> = {
  section: {
    id: string;
    name: string;
    sortOrder: number;
  };
  items: TItem[];
};

const buildProgress = <TItem extends { checked: boolean }>(items: TItem[]): ShoppingSessionProgress => {
  const totalItemCount = items.length;
  const completedItemCount = items.filter((item) => item.checked).length;
  const remainingItemCount = Math.max(totalItemCount - completedItemCount, 0);
  const ratio = totalItemCount === 0 ? 0 : completedItemCount / totalItemCount;
  const percentage = Math.round(ratio * 100);

  return {
    totalItemCount,
    completedItemCount,
    remainingItemCount,
    ratio,
    percentage,
  };
};

export function getFirstSessionSectionId<TItem>(groups: GroupedSection<TItem>[]): string | null {
  const firstNonEmptyGroup = groups.find((group) => group.items.length > 0);
  return firstNonEmptyGroup?.section.id ?? null;
}

export function getFirstIncompleteSessionSectionId<TItem extends { checked: boolean }>(groups: GroupedSection<TItem>[]): string | null {
  const incompleteGroup = groups.find((group) => group.items.length > 0 && group.items.some((item) => !item.checked));
  return incompleteGroup?.section.id ?? null;
}

export function getPreviousSessionSectionId<TItem>(
  groups: GroupedSection<TItem>[],
  currentSectionId: string | null
): string | null {
  const nonEmptySectionIds = groups.filter((group) => group.items.length > 0).map((group) => group.section.id);
  if (!currentSectionId) {
    return nonEmptySectionIds[0] ?? null;
  }

  const currentIndex = nonEmptySectionIds.indexOf(currentSectionId);
  if (currentIndex <= 0) {
    return null;
  }

  return nonEmptySectionIds[currentIndex - 1] ?? null;
}

export function getNextSessionSectionId<TItem>(
  groups: GroupedSection<TItem>[],
  currentSectionId: string | null
): string | null {
  const nonEmptySectionIds = groups.filter((group) => group.items.length > 0).map((group) => group.section.id);
  if (!currentSectionId) {
    return nonEmptySectionIds[0] ?? null;
  }

  const currentIndex = nonEmptySectionIds.indexOf(currentSectionId);
  if (currentIndex < 0 || currentIndex >= nonEmptySectionIds.length - 1) {
    return null;
  }

  return nonEmptySectionIds[currentIndex + 1] ?? null;
}

export function resolveValidCurrentSectionId<TItem extends { checked: boolean }>(
  groups: GroupedSection<TItem>[],
  currentSectionId: string | null
): string | null {
  const nonEmptySectionIds = groups.filter((group) => group.items.length > 0).map((group) => group.section.id);
  if (nonEmptySectionIds.length === 0) {
    return null;
  }

  if (currentSectionId && nonEmptySectionIds.includes(currentSectionId)) {
    return currentSectionId;
  }

  return getFirstIncompleteSessionSectionId(groups) ?? nonEmptySectionIds[0] ?? null;
}

export function getDerivedShoppingSessionStatus<TItem extends { checked: boolean }>(
  session: ShoppingSessionViewModel<TItem>
): ShoppingSessionStatus {
  if (session.progress.totalItemCount === 0) {
    return 'active';
  }

  if (session.progress.remainingItemCount === 0) {
    return 'finished';
  }

  if (session.currentSection?.isCompleted) {
    return 'sectionCompleted';
  }

  return 'active';
}

export function buildShoppingSession<T extends { checked: boolean }>(
  groups: {
    section: {
      id: string;
      name: string;
      sortOrder: number;
    };
    items: T[];
  }[],
  currentSectionId: string | null
): ShoppingSessionViewModel<T> {
  const nonEmptyGroups = groups.filter((group) => group.items.length > 0);

  if (nonEmptyGroups.length === 0) {
    return {
      sections: [],
      currentSection: null,
      currentSectionIndex: -1,
      previousSection: null,
      nextSection: null,
      progress: buildProgress([]),
      isComplete: false,
    };
  }

  const validCurrentSectionId = resolveValidCurrentSectionId(nonEmptyGroups, currentSectionId);
  const sections: ShoppingSessionSection<T>[] = nonEmptyGroups.map((group) => {
    const progress = buildProgress(group.items);
    return {
      sectionId: group.section.id,
      sectionName: group.section.name,
      items: group.items,
      totalItemCount: progress.totalItemCount,
      completedItemCount: progress.completedItemCount,
      isCompleted: progress.remainingItemCount === 0,
    };
  });

  const currentSection = sections.find((section) => section.sectionId === validCurrentSectionId) ?? sections[0] ?? null;
  const currentSectionIndex = currentSection ? sections.findIndex((section) => section.sectionId === currentSection.sectionId) : -1;

  const previousSection = currentSectionIndex > 0 ? sections[currentSectionIndex - 1] ?? null : null;
  const nextSection = currentSectionIndex >= 0 && currentSectionIndex < sections.length - 1 ? sections[currentSectionIndex + 1] ?? null : null;

  const progress = buildProgress(sections.flatMap((section) => section.items));

  return {
    sections,
    currentSection,
    currentSectionIndex,
    previousSection,
    nextSection,
    progress,
    isComplete: progress.remainingItemCount === 0,
  };
}
