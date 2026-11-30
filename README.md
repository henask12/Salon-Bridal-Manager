# Salon & Bridal Manager

A phone-friendly web app for a beauty salon and a bridal rental business. It records sales and rentals, works out the profit on each one, and keeps a shared calendar. English is the main language, with Amharic as a switchable backup (button at the top right).

It has no build step. The whole app is the files in `public/`.

## Try it right now (no setup)

```
cd D:\Personal\salon\app
npx serve public
```

Open the address it prints. With no database configured, the app runs in **local mode**: data is saved only in that browser. In Setup → Costs & staff you can load example data to see how it works.

## Put it online for your sister and her staff

You need a free [Supabase](https://supabase.com) account and a free static host (Vercel, Netlify or Cloudflare Pages).

1. **Create a Supabase project.** Pick a region close to you.
2. **Create the tables.** In the dashboard open **SQL Editor → New query**, paste the whole of `supabase/schema.sql`, and press **Run**.
3. **Create the logins.** Open **Authentication → Users → Add user** (tick "Auto confirm user"). **The first person you add becomes the owner**, so add your sister first. Then add each staff member. Later, the owner can change roles in the app under Setup → Costs & staff → Manage who can sign in.
4. **Turn off public sign-ups.** Authentication → Sign In / Providers → Email: switch off "Allow new users to sign up", so only people you add can get in.
5. **Connect the app.** In **Project Settings → API** copy the *Project URL* and the *anon public* key into `public/config.js`.
6. **Test it.** Run `npx serve public` again. You should now see a sign-in screen.
7. **Publish it.** Deploy the `public` folder (Vercel: import the folder, set the output directory to `public`, no build command). Open the web address on each phone and use "Add to Home screen" so it works like an app.

**Installing on a phone:** when someone opens the link, a purple banner offers **Install**. On Android (Chrome) one tap installs it. On iPhone it shows the steps (Share, then Add to Home Screen), and this only works in **Safari**. If the link is opened inside WhatsApp, Telegram or Facebook, the phone cannot install it: tell people to open it in Chrome or Safari first (the "⋮ / Open in browser" menu).

When you change any file later, also change `VERSION` in `public/sw.js` (for example `salon-v2`) so phones pick up the new files.

## Who can do what

| | Owner | Staff |
|---|---|---|
| Record sales, appointments, dress bookings, payments and returns | yes | yes |
| See profit figures, reports, expenses | yes | no |
| Change services, prices, costs, staff pay, dresses | yes | no |
| Manage logins | yes | no |

The database enforces the write rules. Staff cannot save changes to prices or expenses even by tampering with the app.

## How the money is worked out

- **Supplies:** cost of one ÷ number of uses = cost per use. A service lists how many uses it takes. Counting stock is optional per supply.
- **Staff pay:** an hourly rate × the service minutes, **or** a share of the price (50 = a 50/50 split; 0 on a sale = no split).
- **Rent and bills:** monthly total × salon share % ÷ hours worked with clients = cost per hour, shared across each service by its minutes.
- **Service profit** = price − discount − supplies − staff pay − rent and bills share.
- **Product profit** = selling price × quantity − discount − cost price × quantity.
- **Dress rental profit** = fee + late or damage charge − cleaning − repairs − (purchase price ÷ expected rentals). Deposit given back = deposit − late or damage charge.
- Every sale and rental stores its own costs at that moment, so changing a price later does not rewrite old reports.
- Rentals count in the reports when the dress is returned.

## Amharic

English is the default. The button at the top right switches to Amharic and back. The translations are in `public/i18n.js` and are a first draft: please have a native speaker check them. Any text without a translation stays in English, and your own names for services and products are never translated. To fix or add a line, edit it in that file.

## Files

```
public/index.html            the whole app
public/supabase-adapter.js   talks to Supabase (data, login, live updates)
public/i18n.js               Amharic translations
public/config.js             your Supabase URL and key
public/sw.js, manifest...    lets it open offline and install on a phone
public/vendor/supabase.js    Supabase's browser library (v2)
supabase/schema.sql          database tables and access rules
tests/run.js                 automated checks (npm install, then npm test)
```

## Known limits

- **Offline:** the app opens without internet and shows the last data it saw, but sales made offline are **not** saved or queued. They need a connection.
- **Staff and costs:** staff cannot see profit screens, but the cost and price records are readable by anyone signed in (the app needs them to work). This suits a trusted team. Fully hiding costs would need a server to do the calculations.
- **Data layout:** records are stored as flexible JSON documents in one table. This is simple and works well at a salon's size (thousands of sales). If you later want custom SQL reports, the plan in `../PLAN.md` describes proper tables.
- Dates in Amharic mode still show English month names.
