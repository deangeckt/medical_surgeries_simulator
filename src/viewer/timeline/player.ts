/**
 * Moves the timeline position towards a target step over time.
 * One step forward plays that step's own transition; any other jump is a quick glide.
 */
export class Player {
  private frame = 0;
  private timer = 0;

  constructor(
    private readonly getU: () => number,
    private readonly setU: (u: number) => void,
    private readonly durationInto: (step: number) => number,
    private readonly reducedMotion: () => boolean,
  ) {}

  /** Animates to `target`; resolves true when it arrives, false if interrupted. */
  goTo(target: number): Promise<boolean> {
    this.stop();
    const from = this.getU();
    const distance = target - from;
    if (Math.abs(distance) < 1e-4 || this.reducedMotion()) {
      this.setU(target);
      return Promise.resolve(true);
    }
    const duration = distance > 0 && distance <= 1 ? this.durationInto(target) * distance : 900;
    return new Promise((resolve) => {
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        this.setU(from + distance * t);
        if (t < 1) this.frame = requestAnimationFrame(step);
        else resolve(true);
      };
      this.onStop = () => resolve(false);
      this.frame = requestAnimationFrame(step);
    });
  }

  /** Calls `callback` after `ms` unless stopped first. */
  wait(ms: number, callback: () => void): void {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(callback, ms);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    window.clearTimeout(this.timer);
    const notify = this.onStop;
    this.onStop = null;
    notify?.();
  }

  private onStop: (() => void) | null = null;
}
