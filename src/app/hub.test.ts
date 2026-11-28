import { inHub } from '@/app/hub';

describe('inHub', () => {
  it('is true under /word-quest/ in the Tater Tot Academy hub', () => {
    expect(inHub('/word-quest/')).toBe(true);
    expect(inHub('/word-quest/index.html')).toBe(true);
  });

  it('is false when Word Quest runs on its own', () => {
    expect(inHub('/')).toBe(false);
    expect(inHub('/index.html')).toBe(false);
  });
});
