# Putting CV Builder online

The app is one container: an Express server that also serves the built React app. It keeps nothing on
disk or in memory that matters, so you can run several copies behind one address. The data is in
MongoDB.

## What you need

- A host that runs a Dockerfile and gives you HTTPS
- A MongoDB database, for example MongoDB Atlas
- A domain name
- An account with a payment provider, if you want to sell Pro

## Settings

Set these as environment variables at the host. Never put them in the repository.

| Name | Value |
| --- | --- |
| `MONGODB_URL` | The connection string of your database |
| `JWT_SECRET_KEY` | At least 32 random characters. Changing it logs everyone out. |
| `APP_URL` | `https://your-domain.example`, without a slash at the end |
| `TRUST_PROXY` | `1` when the host puts one proxy in front of the app, which most do |
| `PORT` | Most hosts set it. Otherwise 5000. |
| `PAYMENT_PROVIDER` | Leave it out until you have a real one. Nothing is for sale without it. |
| `CURRENCY`, `PRICE_MONTH`, `PRICE_YEAR` | Prices in the smallest unit: `900` is 9.00 USD |

The Dockerfile sets `NODE_ENV=production`. In production the server refuses to start with a short
secret, without an `https` address, or with the test checkout, which gives Pro away.

Point the health check of the host at `/api/health`. It answers 503 while the database is unreachable.

## Taking real payments

The prices, orders and plan limits work with any provider. What is missing is the part that talks to
yours. [server/billing/payments.ts](../server/billing/payments.ts) lists the two functions it needs
and the three steps to add it. Pro is given only by a signed message from the provider, never because
someone came back from the checkout page.

Try it with the provider's test keys first: pay, cancel, pay twice, and send the same webhook again.

## Before you open it to everyone

- [ ] **Password reset.** There is none yet, because it needs a service that sends email. Until then
      someone who forgets their password cannot get back in.
- [ ] **Legal pages.** A privacy policy, terms, refund rules and a contact address. CVs hold personal
      data and you will take payments, so have these checked for the countries you sell in.
- [ ] **Backups.** Turn them on for the database, and try restoring one.
- [ ] **Login limits.** Each copy of the server counts wrong passwords by itself. With several copies,
      give `express-rate-limit` a shared store.
- [ ] **Errors.** The server writes them to the log of the host. Set up an alert for them.

## Being found in search engines

Each public page is complete HTML with its own title, description, address and structured data, and
the server writes `/sitemap.xml` and `/robots.txt`. Private pages are marked as not for search
engines. That makes the site easy to index. Where it ranks depends on its content, on other sites
linking to it, and on time.

1. Add the domain in Google Search Console and submit `https://your-domain.example/sitemap.xml`.
2. Do the same in Bing Webmaster Tools.
3. Watch which searches show your pages, and write guides that answer them. A new entry in
   `client/src/site/guideTexts.ts` becomes a page and joins the sitemap by itself.
