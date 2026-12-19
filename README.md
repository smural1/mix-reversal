# Mix Reversal

Red wins in every case type. Change the case mix, not the rates, and make Blue hit its overall target in the fewest swaps.

Mix Reversal is a small daily statistics puzzle about Simpson's paradox. The rates are fictional expected success rates, not observed wins. Each trade swaps one case in each direction. Both teams keep the same total and at least one case of each type. After a solve, the scoreboard shows what happens when both teams use the same case mix, and you can inspect a shortest route.

Open `index.html` in your browser. No account, install or backend is needed. For the clipboard button, serve over localhost or HTTPS. Selection for manual copying is available if browser permissions block clipboard writes.

The daily board resets at 00:00 UTC. There are 90 daily boards before the rotation repeats and 30 separate practice boards. Progress is saved locally when browser storage is available. No analytics or user submissions. The client contains the puzzle data; this is a casual benchmark, not a competitive leaderboard.

![Unsolved Mix Reversal board at 390 pixels](evidence/README-preview.png)

## The math

Each overall rate is the sum of the group rates weighted by their case counts, divided by the team's total. Under the same weights, Red must lead because it has a strictly higher rate in all three groups. The shared-weight calculation describes the synthetic numbers; it does not prove causal effects. See [the Utah State teaching applet](https://www.usu.edu/math/schneit/ctis/SP/) and [Chambaz, Drouet and Memetea](https://www.numdam.org/item/JSFS_2020__161_1_42_0.pdf) for the case-mix visualization and the causal distinction respectively.

## Test the rules

```sh
node --test puzzle.test.cjs
```

An independent search checks the shortest solution for every board in the bank. The tests also cover the UTC rollover and illegal or malformed saved swaps.
