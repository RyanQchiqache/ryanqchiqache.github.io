---
title: "swarm-automation: patching a fleet of edge AI devices from a browser"
description: "How I turned a multi-day, terminal-only patching routine for air-gapped NVIDIA Jetson sites into a calm browser cockpit that non-specialists can run safely, with three interactive 3D figures."
scenes: true
styles:
  - /assets/css/swarm.css
scripts:
  - /assets/js/swarm-command.js
---

<p class="lede">A computer vision model is only as good as the device it runs on. If that device misses its security patches, sooner or later someone switches the model off. This post is about the unglamorous half of edge AI: keeping a fleet of air-gapped devices up to date, safely, without depending on the one person who knows the commands.</p>

## The problem

The fleet is a set of sites on a network with no internet access. Each site has an NVIDIA Jetson edge node running the detection containers, a monitor PC for the operators, two cameras and two sirens. Every quarter, all of them need operating-system patches and a new app release.

When I started, a patch round was a manual routine in a terminal. Someone built package bundles on a laptop, copied them over and ran a long list of commands per device. The results varied from site to site, and many steps were never written down. Only a few people could do it, and a mistake meant downtime for a security system.

I first rebuilt the routine as an Ansible pipeline. Packages are worked out offline in two passes, staged the day before and verified on the device before anything changes. Then I built **swarm-automation**, a browser cockpit on top of that pipeline. A colleague who has never used Ansible can now patch the fleet by choosing a site, a device and a step.

<div class="facts">
<div><b>36</b><span>devices on 6 sites: edge node, monitor, 2 cameras and 2 sirens each</span></div>
<div><b>471</b><span>automated tests in the cockpit</span></div>
<div><b>0</b><span>packages installed by the tool itself</span></div>
</div>

## Patching in waves

The fleet never gets patched all at once. One site goes first, then two, then the rest. Each device follows a chain: the edge node first, then the monitor, cameras and sirens. A wave opens only when every site in the last one has passed its checks, including the ones a person ticks by hand at the site, such as an alarm test.

Try it below. Start a patch, then switch on the failing check and run it again.

<figure class="swarm">
<div class="art" data-scene="swarm-fleet">
<img src="/assets/images/swarm-fleet.svg" alt="Six sites around a control node. Site A is patched first, then B and C, then D, E and F.">
<div class="controls" hidden>
<canvas tabindex="0" role="group" aria-label="Fleet illustration. Enter starts a patch, F makes site A fail a check, left and right arrows select a site, A and D rotate."></canvas>
<div class="hint">Drag to orbit · Tap a site</div>
<button class="reset" aria-label="Reset fleet illustration" title="Reset view">↺</button>
<output class="sr"></output>
</div>
</div>
<div class="swarm-board" data-board aria-live="polite"></div>
<figcaption>Each site's ring and lights show its state: <b>○ waiting</b>, <b>◐ running</b>, <b>✓ done</b> or <b>✕ check failed</b>. The board under the figure gives the same information in words. Site names are illustrative.</figcaption>
</figure>

The failing run is the important one. Without waves, a bad patch reaches the whole fleet before anyone notices. With waves, it stops at one site.

## Site → device → step

The cockpit is built around one sentence an operator can say out loud: *"Site B, edge node, patch."* Every screen is one of those three choices. Before anything runs, the page shows the exact command, colour-coded, with a plain-language note on what it does and what it needs.

<div class="cmd-builder" data-cmd>
<div class="pick">
<label>Site <select name="site"><option value="a">Site A</option><option value="b" selected>Site B</option><option value="c">Site C</option><option value="d">Site D</option><option value="e">Site E</option><option value="f">Site F</option></select></label>
<label>Device <select name="device"><option value="edge">Edge node</option><option value="monitor">Monitor</option></select></label>
<label>Step <select name="step"></select></label>
</div>
<pre class="cmd"><code></code></pre>
<p class="cmd-note"></p>
</div>

The command is the same `ansible-playbook` call the runbook describes. That was a deliberate choice. The cockpit adds no hidden logic, so an expert can always copy the command and run it by hand. The run itself happens in `tmux` on the control machine, shown in a terminal in the browser, so closing the laptop doesn't kill a patch halfway through.

## Make the dangerous steps hard to do by accident

Most steps are safe to repeat. Two are not: taking the app down and rebooting. A device that doesn't come back from either is a trip to the site. So the pipeline treats them differently:

- **A device check guards the first downtime step.** After the bundle is unpacked on the device, it asks the package manager whether anything would still be downloaded. If a single package is missing, the run stops while the app is still up.
- **Both steps wait for a typed `yes`.** They don't continue after a timeout, and pressing Enter alone doesn't count.
- **Every run takes a device lock**, so two operators can't patch the same device at the same time.

Run the staircase below once as it is, then leave one package out of the bundle.

<figure class="swarm">
<div class="art" data-scene="swarm-pipeline">
<img src="/assets/images/swarm-pipeline.svg" alt="Ten steps as a staircase, with a barrier between the device check and the compose-down step.">
<div class="controls" hidden>
<canvas tabindex="0" role="group" aria-label="Patch staircase. Enter runs the patch or confirms, Y confirms, M leaves a package out of the bundle, A and D rotate."></canvas>
<div class="hint">Drag to orbit · Press yes when asked</div>
<button class="reset" aria-label="Reset patch staircase" title="Reset view">↺</button>
<output class="sr"></output>
</div>
</div>
<figcaption>Steps 1–4 happen in the days before. The striped barrier lifts only after the device check (step 5) passes. Steps 6 and 8 cause downtime, so they wait for you.</figcaption>
</figure>

I like this figure because the safe path and the unsafe path look the same until step 5. That is exactly how it feels on a real patch day.

## Constraints that shaped the design

- **It installs nothing.** The control machines belong to the operators. A `doctor` command lists what is missing and prints the exact command to install it, and a person decides.
- **Only the Python standard library.** The web server, the state store and the wiki client have no third-party dependencies, so the tool runs the same on an old Ubuntu VM and a new Mac.
- **Plain words.** The interface says "See the device's state" rather than the playbook name. Operators record checks such as "the alarm test works" with a note and a photo.
- **Evidence by default.** Each run produces a before-and-after snapshot of the device, a dated list of upgraded packages and a patch report. A wiki page per site is generated from them, instead of being assembled by hand from screenshots. That also gives the audit trail an ISO 27001 review asks for.
- **Every decision written down.** 23 short architecture decision records explain why things are the way they are, from "runs in tmux" to "edited commands are checked against an allow-list".

## Tests as a safety net

Tooling that can take down a security system needs more tests than tooling that can't. Every release added tests along with its features. The chart shows the count recorded at each release.

<figure class="swarm">
<div class="art" data-scene="swarm-tests">
<img src="/assets/images/swarm-tests.svg" alt="Bar chart of automated tests per release, rising from 281 at version 0.6 to 471 at version 0.15.">
<div class="controls" hidden>
<canvas tabindex="0" role="group" aria-label="Bar chart of automated tests per release. Left and right arrows select a release, A and D rotate."></canvas>
<div class="hint">Hover a bar · Drag to turn</div>
<button class="reset" aria-label="Reset chart" title="Reset view">↺</button>
<output class="sr"></output>
</div>
</div>
<figcaption>Automated tests per release, from 281 to 471. Bars start at zero. Hover or tap a bar for the count and the number of design records at that release.</figcaption>
</figure>

<details>
<summary>Show the numbers as a table</summary>
<table>
<thead><tr><th>Release</th><th>Tests</th><th>Design records</th></tr></thead>
<tbody>
<tr><td>0.6</td><td>281</td><td>15</td></tr>
<tr><td>0.7</td><td>297</td><td>16</td></tr>
<tr><td>0.8</td><td>330</td><td>17</td></tr>
<tr><td>0.9</td><td>340</td><td>18</td></tr>
<tr><td>0.11</td><td>366</td><td>19</td></tr>
<tr><td>0.12</td><td>386</td><td>20</td></tr>
<tr><td>0.12.2</td><td>397</td><td>20</td></tr>
<tr><td>0.13</td><td>427</td><td>20</td></tr>
<tr><td>0.14</td><td>431</td><td>20</td></tr>
<tr><td>0.15</td><td>471</td><td>23</td></tr>
</tbody>
</table>
</details>

The biggest single jump, version 0.13, came from an independent review I asked for. It found nine ways the cockpit's view could drift from reality, such as a run reported as finished when the operator had declined the prompt. Fixing them added 30 tests.

## Where it stands

On 18 December 2026, the complete edge-node patch ran on our lab device entirely through the browser: pre-stage with progress bars, device check, both confirmations and the app coming back up. Next is the same run on the real control machine, and the first patch round with colleagues driving.

## What I learned

- **Verify instead of assuming.** Most serious bugs I found, in the pipeline and in the cockpit, showed up only when I checked a real device or a real log. They looked correct on paper.
- **Safety is a user-interface problem.** A typed `yes` and a barrier before downtime protect more than a long checklist that nobody reads halfway through a long patch day.
- **Constraints help.** "Install nothing" and "standard library only" ruled out half my first ideas, and what was left was simpler to run on someone else's machine.

The figures on this page are illustrations. The site names, hosts and commands are simplified, and the real fleet is not shown. The test and design-record counts are real.
