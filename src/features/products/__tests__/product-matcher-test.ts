import { findProductMatch } from '@/src/features/products/product-matcher';

describe('findProductMatch', () => {
  it.each([
    ['Bananen', 'fruit-banana', 'fruit-vegetables'],
    ['2x Bananen', 'fruit-banana', 'fruit-vegetables'],
    ['2 Stück Bananen', 'fruit-banana', 'fruit-vegetables'],
    ['1 Packung Vollmilch', 'dairy-milk', 'dairy'],
    ['3 Flaschen Cola Zero', 'beverage-cola', 'beverages'],
    ['500 g Hackfleisch', 'meat-mince', 'meat-fish'],
    ['Shampoo', 'household-personal-care', 'household'],
  ])('maps %s to the expected product and store section', (input, productId, storeSectionId) => {
    expect(findProductMatch(input)).toMatchObject({ productId, storeSectionId });
  });

  it.each(['', '   ', 'Irgendein Testprodukt'])('returns null for an unknown input: %s', (input) => {
    expect(findProductMatch(input)).toBeNull();
  });

  it('does not match short aliases inside unrelated words', () => {
    expect(findProductMatch('Ideenbuch')).toBeNull();
  });
});
