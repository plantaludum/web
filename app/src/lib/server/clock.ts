/** The clock of the server. Tests replace `now` to move the time. */
export const clock = {
  now: (): Temporal.Instant => Temporal.Now.instant(),
};
