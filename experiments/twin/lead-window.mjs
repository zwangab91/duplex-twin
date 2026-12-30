// Offline experiment. An adapter must supply a reliable predicted playout time.
// All times use the same monotonic clock in milliseconds. No audio is buffered.
export class LeadWindow {
  #turn
  #pending
  #sent = false
  #last = -Infinity

  #checkClock(now) {
    if (!Number.isFinite(now) || now < this.#last) throw new RangeError('Invalid clock')
    this.#last = now
  }

  // Give each turn a unique handle before requesting an asynchronous estimate.
  open(now) {
    this.#checkClock(now)
    this.#pending = undefined
    this.#sent = false
    this.#turn = Symbol('turn')
    return this.#turn
  }

  // A new estimate replaces any earlier one, including when confidence is lost.
  estimate(turn, now, {supported, audibleMs, renderMs, leadMs, toleranceMs}) {
    this.#checkClock(now)
    if (!turn || turn !== this.#turn || this.#sent) return 'stale'
    this.#pending = undefined
    if (supported !== true) return 'unsupported'
    if (![audibleMs, renderMs, leadMs, toleranceMs].every(Number.isFinite) ||
        renderMs < 0 || leadMs <= 0 || toleranceMs < 0 || toleranceMs >= leadMs)
      return 'unreliable'
    const due = audibleMs - renderMs - leadMs
    if (due < now) return 'late'
    this.#pending = {due, expires:due + toleranceMs}
    return 'scheduled'
  }

  // Called on interruption, first actual playout, disconnect or turn completion.
  close(turn, now) {
    this.#checkClock(now)
    if (turn !== this.#turn) return
    this.#pending = this.#turn = undefined
  }

  // This is a recommendation for the trace only. It never sends a renderer command.
  poll(now) {
    this.#checkClock(now)
    if (!this.#pending || now < this.#pending.due) return
    const {expires} = this.#pending
    this.#pending = undefined
    if (now > expires) return 'expired'
    this.#sent = true
    return 'prepare'
  }
}
