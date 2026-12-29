import { jest } from '@jest/globals';
import { agentRememberConversation } from './agentOperations';

describe('agentRememberConversation', () => {
  test('finishes the operation when remembering fails, so the agent is not stuck', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);
    const finished: any[] = [];
    const ctx = {
      runQuery: async () => {
        throw new Error('Conversation c:1 not found');
      },
      runMutation: async (_ref: any, args: any) => {
        finished.push(args);
      },
    };
    const args = {
      worldId: 'world',
      playerId: 'p:1',
      agentId: 'a:1',
      conversationId: 'c:1',
      operationId: 'o:1',
    };

    // The error still surfaces, so it shows up in the logs.
    await expect((agentRememberConversation as any)._handler(ctx, args)).rejects.toThrow(
      'Conversation c:1 not found',
    );
    expect(finished).toEqual([
      {
        worldId: 'world',
        name: 'finishRememberConversation',
        args: { agentId: 'a:1', operationId: 'o:1' },
      },
    ]);
    jest.restoreAllMocks();
  });
});
