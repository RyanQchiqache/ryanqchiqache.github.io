# Ryan Qchiqache · [Portfolio](https://ryanqchiqache.github.io/)

GitHub Pages builds this Jekyll site from the root of `main`. The output is static HTML. Only the interactive terrain needs JavaScript.

## Publish an article

1. Copy the contents of [the draft template](_drafts/example.md).
2. [Create a Markdown file in _posts](https://github.com/RyanQchiqache/ryanqchiqache.github.io/new/main/_posts). Name it `YYYY-MM-DD-short-title.md`, using the actual publication date in Munich.
3. Replace the title, description and article text, keeping both lines of three dashes. Commit to `main` or merge a pull request.

The first published post adds **Blog** to the navigation. New posts appear newest first at [/blog/](https://ryanqchiqache.github.io/blog/). A filename ending in `-short-title.md` creates `/blog/short-title/`. Use a unique slug for each article. Future dates require another build after that date.

Drafts in `_drafts/` are excluded from the deployed site but **visible in the public repository**. Keep confidential drafts outside the repository.

## Edit the portfolio

| Change | Edit |
| --- | --- |
| Add or reorder projects | [_data/projects.yml](_data/projects.yml). Copy one list item. Place optional artwork in `assets/images/` and use the filename in `image`. |
| Add a position | [_data/experience.yml](_data/experience.yml), newest first |
| Change the introduction or bio | [_includes/hero.html](_includes/hero.html) or [_includes/about.html](_includes/about.html) |
| Change social links, metadata or post defaults | [_config.yml](_config.yml) |
| Change site navigation or footer | `_includes/header.html` or `_includes/footer.html` |
| Change page structure | `_layouts/default.html`, `_layouts/post.html` or `index.html` |
| Change presentation or terrain | `assets/css/site.css` or `assets/js/terrain.js` |

For a standalone page, add a file such as `research/index.md` with the following content and link it from the header.

```markdown
---
layout: default
title: Research
---

# Research

Describe the research here.
```

## Preview locally

With Ruby and Bundler installed, run the following in the repository root.

```sh
bundle install
bundle exec jekyll serve --drafts
```

Visit [localhost:4000](http://localhost:4000). Omit `--drafts` to preview published content only. Restart the server after changing `_config.yml`. Check [Actions](https://github.com/RyanQchiqache/ryanqchiqache.github.io/actions) for the deployment result.

## Interactive illustrations

The homepage loads the project viewers as they approach the viewport. Each entry in
`_data/projects.yml` can optionally specify a `scene`, a short `hint` and keyboard
`instructions`. Without WebGL or JavaScript the original SVG remains visible.

To add a viewer, register a dynamic import in `assets/js/projects.js` and export a
builder from `assets/js/scenes/`. The shared stage handles the camera, resizing,
input, visibility, reduced motion and reset. The scene returns its tick, reset and
key handlers and can provide pointer handlers and a custom render pass.
Return true from tick only when another frame is necessary.

A scene can also return `demo(dt, t)`. The stage then plays it in a loop while the
scene is visible and nobody is using it (`assets/js/autoplay.js`): hovering, holding a
pointer down or using the keyboard pauses the demo, and it resumes from where it was
shortly after. `t` is the demo's own clock and stops while paused. Announcements made
from a demo are not read out. Scenes without a demo get the short entrance cue. The
hero mountain uses the same rule: it turns continuously, eases to a stop on hover and
speeds back up when the pointer leaves. Visitors who prefer reduced motion see no
demos and a still mountain.

A post can use the same viewers. Set `scenes: true` in its front matter and add the
markup from `_includes/projects.html` (an `.art` element with `data-scene`). Optional
`styles` and `scripts` lists load extra files for that page only, as in
`_posts/2026-12-26-swarm-automation.md`.

The aerial map and street classification are procedural illustrations. The review
intervals illustrate scheduling and do not read personal study data. Three.js
0.180.0 is served locally from `assets/js/vendor/` with its MIT license.

## Experience scenes

The scenes in `_data/experience.yml` use the shared viewer and have static image fallbacks.
A position can list several `projects`, each with its own scene, text, figures and devices.
The edge-deployment project reuses the fleet figure from the swarm-automation post: four
example sites patched in waves, where a failed check holds the later waves. It is
illustrative and has no network connection.
The research vehicle scans before driving. The animation plays once in view or on
request with reduced motion. The example returns are sampled from synthetic geometry.
The people-tracking street is simulated and runs no model. Its scores follow how much of
each person the camera can see. Drag the van to hide someone and the track continues as
a dashed prediction with the same ID.
