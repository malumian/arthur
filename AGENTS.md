# Repository Guidelines

## Project Structure

This personal website and blog use Astro 5. Define routes in `src/pages/`, shared page layouts in `src/layouts/`, and reusable UI in `src/components/`. Keep styles in `src/styles/` and site-wide constants in `src/consts.ts`.

Add Markdown or MDX posts to `src/content/blog/` using lowercase, hyphenated filenames such as `hello-internet.md`. The schema in `src/content.config.ts` requires `title` and `date` in frontmatter and accepts an optional `lang`. Group post images under `src/assets/blog/<post-slug>/`. Put files served unchanged, such as videos and PDFs, in `public/`.

## Development Commands

Run these commands from the repository root.

- `npm ci` installs dependencies from `package-lock.json` and sets up Husky.
- `npm run dev` starts the local development server.
- `npm run lint` checks `src/` with ESLint. Use `npm run lint:fix` to apply automatic fixes.
- `npm run format` formats files under `src/` with Prettier.
- `npm run build` generates the production site in `dist/`.
- `npm run preview` serves the latest production build locally.

## Coding Style and Naming

Use two-space indentation, single quotes, semicolons, and trailing commas. Omit spaces inside import braces. Follow Astro’s strict TypeScript settings and use the `@/` alias for imports from `src/`. Use PascalCase for components and layouts such as `HeaderLink.astro`. Use lowercase, hyphenated filenames for utilities such as `src/utils/get-sorted-posts.ts`.

The Husky pre-commit hook runs Prettier and ESLint fixes on staged Astro, TypeScript, and CSS files.

## Testing

The repository has no automated test suite or coverage threshold. Run `npm run lint` and `npm run build` before submitting changes. Preview affected pages at narrow and wide screen sizes. For blog changes, verify that the post appears in the listing, opens from its link, and loads its media.

## Commits and Pull Requests

Follow the short, imperative subjects used in recent commits, such as `Add globe` and `Update resume`. Name the affected feature and describe the change.

Describe the change and how you verified it. Link related issues and include screenshots for visible changes. Pushes to `main` trigger deployment to GitHub Pages.
