// Builds the command the way swarm-automation shows it before every run.
const STEPS = {
  device_state: {
    label: "See the device's state",
    play: "playbooks/device_state.yml",
    note: "Read-only. Saves a snapshot, so the state before and after the patch can be compared.",
  },
  refresh_lists: {
    label: "Refresh lists (pass 1)",
    play: "playbooks/refresh_lists.yml",
    note: "Records what the device has installed, so the packages it needs can be worked out offline.",
  },
  resolve: {
    label: "Resolve upgrade (pass 2)",
    play: "playbooks/resolve_upgrade_sig.yml",
    internet: true,
    note: "Needs internet, so it runs on the control node in a container and never touches the device.",
  },
  prestage: {
    label: "Pre-stage",
    play: { edge: "playbooks/prestage_edge.yml", monitor: "playbooks/prestage_monitor.yml" },
    note: "Copies the bundle and app images the day before, then checks their checksums on the device.",
  },
  site: {
    label: "Patch",
    play: "site.yml",
    lock: true,
    note: "Checks the bundle on the device first, then asks for yes + ENTER before the app goes down and before a reboot.",
  },
  upgrade_report: {
    label: "What was upgraded",
    play: "playbooks/upgrade_report.yml",
    note: "Read-only. Turns the package history into a dated table for the patch report.",
  },
  collect_app_logs: {
    label: "Read the app's logs",
    play: "playbooks/collect_app_logs.yml",
    only: "edge",
    note: "Read-only. Collects container and app logs after the patch. Log files are marked sensitive.",
  },
};

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

for (const root of document.querySelectorAll("[data-cmd]")) {
  const site = root.querySelector("[name=site]"),
    device = root.querySelector("[name=device]"),
    step = root.querySelector("[name=step]"),
    code = root.querySelector("code"),
    note = root.querySelector(".cmd-note");
  step.innerHTML = Object.entries(STEPS)
    .map(([id, s]) => `<option value="${id}">${esc(s.label)}</option>`)
    .join("");
  step.value = "site";
  function render() {
    const s = STEPS[step.value];
    if (s.only && device.value !== s.only) device.value = s.only;
    const play = typeof s.play === "string" ? s.play : s.play[device.value];
    const host = `site_${site.value}_${device.value}`;
    const parts = [
      `<span class="p">ansible-playbook</span>`,
      `<span class="i">-i inventory/hosts.yml</span>`,
      `<span class="p">${play}</span>`,
      `<span class="l">--limit ${host}</span>`,
      `<span class="v">--ask-vault-pass</span>`,
    ];
    if (s.internet) parts.push(`<span class="o">-e resolve_for=${host}</span>`);
    code.innerHTML = parts.join(" \\\n  ");
    const tags = [
      s.internet && "needs internet",
      s.lock && "takes the device lock",
      !s.lock && !s.internet && "safe to run in parallel",
    ].filter(Boolean);
    note.innerHTML = `<strong>${tags.join(" · ")}</strong> ${esc(s.note)}`;
  }
  root.addEventListener("change", render);
  render();
}
