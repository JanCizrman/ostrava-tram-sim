import type { AiTrafficManager, AiTramState, StopPoint, Vec2 } from '../core/index.ts';

/**
 * World-level coordinator for AI Ostrava DPO trams (Tatra T3, VarioLF, Stadler Tango NF2),
 * station dwell stops, and driver bell greeting interactions.
 */
export class WorldAiTramController {
  constructor(private readonly trafficManager: AiTrafficManager, stops: readonly StopPoint[] = []) {
    if (stops.length > 0) {
      this.trafficManager.setStops(stops);
    }
  }

  setStops(stops: readonly StopPoint[]): void {
    this.trafficManager.setStops(stops);
  }

  /**
   * Notifies nearby oncoming AI trams within 35 m that the player rang their bell.
   */
  triggerPlayerBellGreeting(playerFrontPos: Vec2): number {
    return this.trafficManager.notifyPlayerBell(playerFrontPos, 35);
  }

  /**
   * Returns any AI trams whose 0.3-0.7 s reply bell countdown finished this frame.
   */
  consumeBellReplies(): readonly AiTramState[] {
    return this.trafficManager.consumeAiTramBellReplies();
  }

  getTrams(): readonly AiTramState[] {
    return this.trafficManager.getTrams();
  }
}
