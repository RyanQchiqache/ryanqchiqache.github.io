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
