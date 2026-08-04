import {
  buildShoppingSession,
  getDerivedShoppingSessionStatus,
  getNextSessionSectionId,
  getPreviousSessionSectionId,
  resolveValidCurrentSectionId,
} from '@/src/features/shopping-session/shopping-session-service';

type TestItem = {
  id: string;
  checked: boolean;
};

const groups = [
  {
    section: { id: 'fruit', name: 'Obst & Gemüse', sortOrder: 1 },
    items: [{ id: 'banana', checked: true }],
  },
  {
    section: { id: 'dairy', name: 'Molkereiprodukte', sortOrder: 2 },
    items: [
      { id: 'milk', checked: false },
      { id: 'cheese', checked: false },
    ],
  },
  {
    section: { id: 'beverages', name: 'Getränke', sortOrder: 3 },
    items: [{ id: 'water', checked: false }],
  },
];

describe('shopping-session-service', () => {
  it('starts at the first incomplete section and calculates overall progress', () => {
    const session = buildShoppingSession(groups, null);

    expect(session.currentSection?.sectionId).toBe('dairy');
    expect(session.currentSectionIndex).toBe(1);
    expect(session.progress).toEqual({
      totalItemCount: 4,
      completedItemCount: 1,
      remainingItemCount: 3,
      ratio: 0.25,
      percentage: 25,
    });
    expect(session.isComplete).toBe(false);
  });

  it('keeps a still-valid current section even when it is complete', () => {
    const session = buildShoppingSession(groups, 'fruit');

    expect(session.currentSection?.sectionId).toBe('fruit');
    expect(getDerivedShoppingSessionStatus(session)).toBe('sectionCompleted');
  });

  it('recovers an invalid current section by selecting the first incomplete section', () => {
    expect(resolveValidCurrentSectionId(groups, 'missing')).toBe('dairy');
  });

  it('navigates between non-empty sections', () => {
    expect(getPreviousSessionSectionId(groups, 'dairy')).toBe('fruit');
    expect(getNextSessionSectionId(groups, 'dairy')).toBe('beverages');
    expect(getPreviousSessionSectionId(groups, 'fruit')).toBeNull();
    expect(getNextSessionSectionId(groups, 'beverages')).toBeNull();
  });

  it('marks a session as finished after every item is checked', () => {
    const completedGroups = groups.map((group) => ({
      ...group,
      items: group.items.map((currentItem): TestItem => ({ ...currentItem, checked: true })),
    }));
    const session = buildShoppingSession(completedGroups, 'beverages');

    expect(session.progress.remainingItemCount).toBe(0);
    expect(session.progress.percentage).toBe(100);
    expect(session.isComplete).toBe(true);
    expect(getDerivedShoppingSessionStatus(session)).toBe('finished');
  });

  it('keeps an empty session active instead of treating it as completed', () => {
    const session = buildShoppingSession<TestItem>([], null);

    expect(session.currentSection).toBeNull();
    expect(session.progress.totalItemCount).toBe(0);
    expect(session.isComplete).toBe(false);
    expect(getDerivedShoppingSessionStatus(session)).toBe('active');
  });
});
