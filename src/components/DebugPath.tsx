import { Graphics } from '@pixi/react';
import { Graphics as PixiGraphics } from 'pixi.js';
import { useCallback } from 'react';
import { Doc } from '../../convex/_generated/dataModel';
import { Player } from '../../convex/aiTown/player';
import { unpackPathComponent } from '../../convex/util/types';

export function DebugPath({ player, tileDim, now }: { player: Player; tileDim: number; now?: number }) {
  const path = player.pathfinding?.state.kind == 'moving' && player.pathfinding.state.path;
  const draw = useCallback(
    (g: PixiGraphics) => {
      g.clear();
      if (!path) {
        return;
      }
      const clock = now ?? Date.now();
      const px = player.position.x * tileDim + tileDim / 2;
      const py = player.position.y * tileDim + tileDim / 2;
      g.moveTo(px, py);
      g.lineStyle(2, debugColor(player.id), 0.5);
      let drawn = false;
      for (const p of path) {
        const { position, t } = unpackPathComponent(p as any);
        if (t < clock) {
          continue;
        }
        const x = position.x * tileDim + tileDim / 2;
        const y = position.y * tileDim + tileDim / 2;
        g.lineTo(x, y);
        drawn = true;
      }
      if (!drawn) {
        g.clear();
      }
    },
    [path, now, player.position.x, player.position.y, tileDim, player.id],
  );
  return path ? <Graphics draw={draw} /> : null;
}
function debugColor(_id: string) {
  return { h: 0, s: 50, l: 90 };
}
