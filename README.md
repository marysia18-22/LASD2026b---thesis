This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started
First, installs all the dependencies listed within package.json in the local node_modules folder. Run this script once after cloning the repositiry.

```bash
yarn install
```

Then, edit package.json and provide the IP address of your server or change:
```
"dev": "next dev -H yourServerIP",
```
to
```
"dev": "next dev",
```

Finally, run the development server:

```bash
yarn dev
# or
npm run dev
```

Open [http://yourServerIP:3000](http://yourServerIP:3000) with your browser to see the result.

## Updating LASD publications

The searchable catalog is stored in `data/lasd-publications.bib` and served to the browser by `/api/publications`. For editions with a dedicated DBLP table of contents, download its BibTeX export and merge it into the catalog with:

```bash
npm run publications:update -- path/to/dblp-export.bib
```

The importer accepts downloaded BibTeX exports for any edition. It keeps conference-paper entries whose proceedings identify LASD, skips proceedings-level entries, merges matching records by normalized title, year, and proceedings, and sorts the catalog by year. The `--dblp` shortcut currently has a direct URL configured only for LASD 2021:

```bash
npm run publications:update -- --dblp 2021
```

If that request receives a bot-check page, download the BibTeX export in a browser and use the file import command. For editions embedded in larger SAC, FedCSIS, or ISD proceedings, export the LASD track entries specifically; do not import an entire volume because it contains unrelated papers. Review each imported batch before committing the updated catalog.

See [the catalog maintenance runbook](docs/lasd-publications-maintenance.md) for the paper discovery, source verification, and review steps. In particular, `--lasd-track` skips the proceedings-name check; it does not filter whole-volume exports for you.

Run `npm run publications:check-names` for the offline catalog/reference consistency check, or `npm run publications:verify-sources` for a live, author-name-only comparison against linked publication sources. The live checker writes an HTML report to `reports/publication-source-check.html`; see the runbook for what each result means and what it does not verify.

You can start editing the page by modifying `pages/index.js`. The page auto-updates as you edit the file.

## Program Committee certificates

Separate module in `certificate/` (PDF template, fonts, server logic). Data: `data/committee.csv` and `data/edition.json` → `certificate`. Routes: `/certificates/bulk` (organizer UI) and `/api/certificates/bulk` (ZIP API).

1. `npm run dev`
2. Open [http://localhost:3000/certificates/bulk](http://localhost:3000/certificates/bulk)

### Environment variable: `CERTIFICATE_ADMIN_SECRET`

Password for certificate downloads. The API reads `CERTIFICATE_ADMIN_SECRET` on the server and falls back to the `DEV_ADMIN_SECRET` constant in `certificate/auth.js` when it is unset. The fallback is active in production too, so configure the environment variable for production rather than relying on the fallback.

| Where | How to set |
|-------|------------|
| **Local** | Create `.env.local` in the project root: `CERTIFICATE_ADMIN_SECRET=your-secret-here` (file is gitignored). Restart `npm run dev`. |
| **Netlify** | Site settings → Environment variables → add `CERTIFICATE_ADMIN_SECRET` with a strong value. Redeploy after changing it. |

Changing the environment variable requires a new deploy. The API route checks the password server-side.

Generate a secret, for example:

```bash
openssl rand -hex 32
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/import?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
