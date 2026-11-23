// Pipeline lanes for pi-subagents. Run from the launcher repo:
//
//   subagent({ workflow: "./pipeline/lane.js", args: { lane: "audit",   game: "penelope", home: "~/penelope-pangolin" } })
//   subagent({ workflow: "./pipeline/lane.js", args: { lane: "promote", game: "alligator" } })
//   subagent({ action: "validate", workflow: "./pipeline/lane.js" })
//
// These lanes do the machine part of docs/pipeline/README.md and stop at the first human gate.
// A lane never merges, never tags, and never invents a decision that belongs in the grill.

const lane = args.lane;
const game = args.game;
const home = args.home;
const launcher = "/Users/dentonsmacbookair/charlottes-games";
const gameDoc = "docs/pipeline/games/" + game + ".md";

if (!lane || !game) {
  throw new Error("args.lane and args.game are required (audit | promote)");
}

if (lane === "audit") {
  if (!home) throw new Error("args.home is required for lane=audit");

  const audit = await runs.run("audit", {
    label: "Audit " + game + " against the benchmark",
    agent: "scout",
    cwd: home,
    task: [
      "TASK: Produce the P1.1 bench audit for '" + game + "' at " + home + ".",
      "",
      "AUTHORITY: read-only. Do not edit, create, move, or delete any file. Do not start servers.",
      "",
      "READ FIRST, in this order:",
      "1. " + launcher + "/docs/pipeline/benchmark.md — the 14 dimensions and the scoring anchors.",
      "2. " + launcher + "/docs/pipeline/games/" + game + ".md — what is already known, unless it does not exist yet.",
      "3. " + launcher + "/docs/pipeline/scout-butterfly-benchmark.md — what a 5/5 looks like.",
      "",
      "REPORT:",
      "- As-is facts with file:line evidence: input handlers, start gate, exit affordance, offline references, storage keys, audio, tests, docs, failure states, crash behaviour.",
      "- A score 0-5 for each of the 14 dimensions with a one-line justification.",
      "- Gaps as a table: dimension | current | target | concrete task | effort S/M/L.",
      "- The top 5 tasks in order of what unblocks the most.",
      "- Open questions for the P1.2 grill, numbered, each with your recommendation. Do not answer them.",
      "- Anything you could not verify, listed as UNVERIFIED.",
      "",
      "LIMITS: ≤900 words, counted numbers only, never guess.",
    ].join("\n"),
    output: gameDoc,
  });

  const challenge = await runs.run("challenge", {
    label: "Challenge the " + game + " audit",
    agent: "reviewer",
    task: [
      "A bench audit was just written for the game '" + game + "':",
      "",
      audit.output,
      "",
      "It will drive a revamp whose bar is " + launcher + "/docs/pipeline/benchmark.md.",
      "",
      "Your job is adversarial and read-only:",
      "1. Find claims in the audit that its own evidence does not support.",
      "2. Find dimensions scored too generously.",
      "3. Find a blocking risk the audit misses for a four-year-old playing keyboard-only.",
      "4. Say whether the effort estimate holds.",
      "",
      "Report in ≤300 words as a list of findings, each with the audit line it attacks and the smallest sufficient correction. If it is sound, say so plainly.",
    ].join("\n"),
  });

  return {
    stage: "P1.1",
    artifact: gameDoc,
    challenge: challenge.output,
    stoppedAt: "P1.2 grill — needs Denton",
  };
}

if (lane === "promote") {
  const built = await runs.run("promote", {
    label: "Promote " + game + " into the launcher manifest",
    agent: "worker",
    cwd: launcher,
    task: [
      "TASK: P2.1-P2.3 of " + launcher + "/docs/pipeline/README.md for the game '" + game + "'.",
      "",
      "PRE-CONDITIONS you must verify, not assume: " + gameDoc + " has P1.8 ticked with the launcher-ready",
      "contract satisfied, every line pointing at evidence. If any line is unevidenced, STOP and report;",
      "do not promote.",
      "",
      "THEN:",
      "1. Move the entry out of src/candidates.js into src/games.js (add GAME_FILES in src/main.js for a",
      "   static game). Use the game's own title, colours and glyph — invent nothing.",
      "2. Update the tests that assert the manifest: tests/games.test.mjs, tests/candidates.test.mjs,",
      "   tests/wiring.test.mjs, tests/journey.test.mjs as needed. Keep every existing test passing.",
      "3. Run `npm test`. Paste the counts.",
      "4. Run `npm test && npm run verify:packaged`, and report PACKAGED_OK or the exact failure.",
      "5. Refresh the hub screenshot evidence via `node scripts/capture-hub.mjs` if it exists.",
      "",
      "AUTHORITY: you may edit only src/, tests/, hub/ and docs/pipeline/. Do not touch package.json",
      "`name`, do not rename the app, do not publish anything, do not merge or tag.",
      "If a test cannot pass because the game itself is at fault, revert your manifest change and report",
      "the game defect instead of weakening the test.",
    ].join("\n"),
  });

  const review = await runs.run("review-promotion", {
    label: "Review the " + game + " promotion",
    agent: "reviewer",
    cwd: launcher,
    task: [
      "A subagent just promoted the game '" + game + "' into the launcher manifest.",
      "Its report:",
      "",
      built.output,
      "",
      "Review against " + launcher + "/docs/pipeline/README.md (P2) and docs/pipeline/benchmark.md.",
      "Check specifically:",
      "1. The candidate entry is gone and the manifest entry is complete and truthful.",
      "2. Tests were adapted rather than weakened — compare with `git diff tests/`.",
      "3. The claimed test count and PACKAGED_OK are plausible from the diff and the run log.",
      "4. Nothing outside src/, tests/, hub/ and docs/ changed.",
      "5. The launcher-ready contract is actually evidenced at P1.8, not asserted.",
      "",
      "Report ≤350 words: verdict (ready / not ready), findings with file:line, and the smallest",
      "sufficient correction for each.",
    ].join("\n"),
  });

  return {
    stage: "P2",
    promote: built.output,
    review: review.output,
    stoppedAt: "human merge — agents do not merge",
  };
}

throw new Error("unknown lane: " + lane + " (expected audit | promote)");
