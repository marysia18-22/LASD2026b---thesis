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


## Program Committee certificates

Separate module in `certificate/` (PDF template, fonts, server logic). Data: `data/committee.csv` and `data/edition.json` → `certificate`. Routes: `/certificates/bulk` (organizer UI) and `/api/certificates/bulk` (ZIP API).

### Signature mode: `CERTIFICATE_SIGNATURE_MODE`

Choose how certificate generation gets track chair signatures. The default is `upload`.

| Value | Behavior |
|-------|----------|
| `upload` | Organizers may upload optional PNG or JPEG signatures for each generation. |
| `netlify` | Organizers manage optional saved signatures in Netlify Blobs. Saved images are reused by sample and bulk generation. |

For local development, set `CERTIFICATE_SIGNATURE_MODE=upload` in `.env.local` and restart `npm run dev`. To test Blobs locally, run the app with Netlify Dev (`netlify dev`) so Netlify can provide its local Blobs store.

On Netlify, open **Project configuration → Environment variables**, add `CERTIFICATE_SIGNATURE_MODE` with value `upload` or `netlify`, make sure it applies to the deploy context you are testing, then redeploy. The certificate page reads the setting at build time, and the API checks it at request time, so redeploy after changing it. In `netlify` mode, enter the organizer secret, load signature status, then select an image to save or replace it. Use the delete link to remove a saved image. Saved signatures are keyed by chair email and shared across deploy contexts through the site-wide Blobs store. Switching back to `upload` mode does not delete stored images; they remain in Blobs until explicitly deleted in `netlify` mode.

This integration uses `@netlify/blobs` 11, which requires Node.js 22.12 or newer. The project pins Node.js 24 in `.nvmrc`; Netlify follows this file when selecting the build version. See [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/) and [Netlify build dependencies](https://docs.netlify.com/build/configure-builds/manage-dependencies/).

1. `npm run dev`
2. Open [http://localhost:3000/certificates/bulk](http://localhost:3000/certificates/bulk)

### Environment variable: `CERTIFICATE_ADMIN_SECRET`

Password for certificate downloads. The API reads `CERTIFICATE_ADMIN_SECRET` on the server. If it is unset during local development, the API uses the `DEV_ADMIN_SECRET` constant in `certificate/auth.js`. In production, an unset variable disables certificate API access; configure a strong value in Netlify.

| Where | How to set |
|-------|------------|
| **Local** | Run `npm run dev` to use the development default in `/certificate/auth.js`, or create `.env.local` in the project root with `CERTIFICATE_ADMIN_SECRET=your-secret-here` (file is gitignored). Restart the server after changing it. |
| **Netlify** | Project configuration → Environment variables → Add a variable → Add a single variable: `CERTIFICATE_ADMIN_SECRET` with a strong value. Redeploy after changing it. |

If unset, the development server uses `DEV_ADMIN_SECRET`; production API access is denied.

Generate a secret, for example:

```bash
openssl rand -hex 32
```

## Updating LASD publications

The searchable catalog is stored in `data/lasd-publications.bib` and served to the browser by `/api/publications`. 

New publications from future editions should be added to `data/lasd-publications.bib` to be searable on the site.

If the official publication site does not offer a bulk download option, the DBLP site may be used.

See [the catalog maintenance runbook](lasd-publications-maintenance.md) for the paper discovery, source verification, and review steps.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/import?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
