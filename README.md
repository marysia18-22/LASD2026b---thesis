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

1. `npm run dev`
2. Open [http://localhost:3000/certificates/bulk](http://localhost:3000/certificates/bulk)

### Environment variable: `CERTIFICATE_ADMIN_SECRET`

Password for certificate downloads. The API reads `CERTIFICATE_ADMIN_SECRET` on the server and falls back to the `DEV_ADMIN_SECRET` constant in `certificate/auth.js` when it is unset. The fallback is active in production too, so configure the environment variable for production rather than relying on the fallback.

| Where | How to set |
|-------|------------|
| **Local** | Set the `DEV_ADMIN_SECRET` in `/certificate/auth.js` to test the function locally; or create `.env.local` in the project root: `CERTIFICATE_ADMIN_SECRET=your-secret-here` (file is gitignored). Restart `npm run dev`. |
| **Netlify** | Project configuration → Environment variables → Add a variable → Add a single variable: `CERTIFICATE_ADMIN_SECRET` with a strong value. Redeploy after changing it. |

If unset, the app uses the development default `DEV_ADMIN_SECRET` (see `certificate/auth.js`).

Generate a secret, for example:

```bash
openssl rand -hex 32
```

## Updating LASD publications

The searchable catalog is stored in `data/lasd-publications.bib` and served to the browser by `/api/publications`. 

New publications from future editions should be added to `data/lasd-publications.bib` to be searable on the site.

If the official publication site does not offer a bulk download option, the DBLP site may be used.

See [the catalog maintenance runbook](docs/lasd-publications-maintenance.md) for the paper discovery, source verification, and review steps. 

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/import?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
