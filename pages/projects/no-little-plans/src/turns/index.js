// One file per piece. TURNS[piece](t, now, was) adds that turn to the film from time t and returns when it ends.
// now and was are the levels after and before, so every piece reacts to what is already there.

const TURNS = {};
