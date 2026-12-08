import { engineInsertInput } from './abstractGame';

// Just enough of a database for engineInsertInput: the newest numbered input
// (if any), the engine document, and a record of what gets inserted.
function fakeCtx(lastInput: { number: number } | null, processedInputNumber?: number) {
  const inserted: any[] = [];
  const query = {
    withIndex: () => query,
    order: () => query,
    first: async () => lastInput,
  };
  const db = {
    query: () => query,
    get: async () => ({ processedInputNumber }),
    insert: async (_table: string, doc: any) => {
      inserted.push(doc);
      return 'inputId';
    },
  };
  return { ctx: { db } as any, inserted };
}

describe('engineInsertInput', () => {
  test('numbers the first ever input 0', async () => {
    const { ctx, inserted } = fakeCtx(null);
    await engineInsertInput(ctx, 'engine' as any, 'join', {});
    expect(inserted[0].number).toBe(0);
  });

  test('continues after the newest input', async () => {
    const { ctx, inserted } = fakeCtx({ number: 7 }, 5);
    await engineInsertInput(ctx, 'engine' as any, 'join', {});
    expect(inserted[0].number).toBe(8);
  });

  test('continues after the engine cursor when every input was vacuumed', async () => {
    const { ctx, inserted } = fakeCtx(null, 41);
    await engineInsertInput(ctx, 'engine' as any, 'join', {});
    expect(inserted[0].number).toBe(42);
  });
});
