# Pastora's Catering

A catering booking system with a client side (book events, pay online) and an admin side (manage bookings and payments).

**Stack:** React (Vite) front end, Express API, PostgreSQL database, Xendit (test mode) for GCash payments.

```
Browser (React)  ->  Express API (server/)  ->  PostgreSQL
 localhost:5173        localhost:4000            localhost:5432
                            ^
                            |  payment notifications (webhook)
                         Xendit  <-- GCash checkout page (sandbox)
```

---

## 1. What you need

Install these first.

| Tool | Version | Required? | Why |
|---|---|---|---|
| [Node.js](https://nodejs.org) | **20.19 or newer** (22 LTS recommended) | Yes | Runs the API and the React app. Older versions fail with a Vite error. |
| [PostgreSQL](https://www.postgresql.org/download/) | 14 or newer | Yes | The database. The installer includes **pgAdmin**. |
| [Git](https://git-scm.com/downloads) | any | Yes | To clone the project. |
| Xendit test keys | n/a | Only for GCash | Ask the team member who owns the Xendit account. See step 5. |
| [ngrok](https://ngrok.com/download) | any | **Optional** | Only needed to receive Xendit's webhook. See section 4. |

Check your versions:

```bash
node -v      # must be v20.19.0 or higher (or v22.12.0+)
git --version
```

During the PostgreSQL install you will be asked to set a password for the `postgres` user. **Remember it.** You need it in step 4.

> **What works without what?**
> - Only Node + PostgreSQL: the whole app works, except paying with GCash.
> - Plus Xendit test keys: GCash works. After paying, the Payments page checks Xendit and marks the payment as paid.
> - Plus ngrok: Xendit also sends the "paid" notification instantly (webhook).

---

## 2. First-time setup

Each person has their **own local database**. Data is not shared through GitHub. Only the SQL files that build it are shared.

### Step 1: Get the code and install packages

There are **two** `package.json` files (the website and the server), so run `npm install` twice.

```bash
git clone <repo-url>
cd Pastora-Catering
npm install

cd server
npm install
cd ..
```

### Step 2: Create the database

In **pgAdmin**:
1. Connect to your server (enter your `postgres` password).
2. Right-click **Databases > Create > Database...**
3. Name it exactly `pastora-catering` and click **Save**.

Or with a terminal: `psql -U postgres -c "CREATE DATABASE \"pastora-catering\""`

### Step 3: Create the tables and starter data

Run these **five files, in this order, once each**, against the `pastora-catering` database:

```
database/01_schema.sql
database/02_rules_and_seed.sql
database/03_menu_and_dates.sql
database/04_xendit.sql
database/05_color_motif.sql
```

In pgAdmin, for each file:
1. Right-click the `pastora-catering` database > **Query Tool**.
2. Click the **Open File** icon (folder) and choose the file, or paste its contents.
3. Press **F5** (Execute). Wait for "Query returned successfully".
4. Repeat for the next file.

Or with a terminal (from the project folder):

```bash
psql -U postgres -d pastora-catering -f database/01_schema.sql
psql -U postgres -d pastora-catering -f database/02_rules_and_seed.sql
psql -U postgres -d pastora-catering -f database/03_menu_and_dates.sql
psql -U postgres -d pastora-catering -f database/04_xendit.sql
psql -U postgres -d pastora-catering -f database/05_color_motif.sql
```

(If `psql` is "not recognized" on Windows, use pgAdmin instead.)

### Step 4: Create your `server/.env` file

This file holds your private settings. It is **not** in GitHub, so you create it yourself.

Copy the example file:

```bash
cd server

# Mac / Linux
cp .env.example .env

# Windows (Command Prompt or PowerShell)
copy .env.example .env
```

Open `server/.env` in a text editor and fill it in:

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/pastora-catering
JWT_SECRET=any-long-random-string-you-make-up
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
XENDIT_SECRET_KEY=xnd_development_xxxxxxxx
XENDIT_CALLBACK_TOKEN=your-webhook-verification-token
```

| Variable | What to put |
|---|---|
| `DATABASE_URL` | Replace `YOUR_PASSWORD` with **your** PostgreSQL password. If the password contains special characters, encode them (`@` becomes `%40`, `#` becomes `%23`). |
| `JWT_SECRET` | Any long random text. Used to sign login tokens. |
| `PORT` | Leave as `4000`. |
| `CLIENT_ORIGIN` | Leave as `http://localhost:5173`. The API only accepts requests from this address, and Xendit sends people back to it after paying. |
| `XENDIT_SECRET_KEY` | The Xendit **test** secret key (starts with `xnd_development_`). See step 5. |
| `XENDIT_CALLBACK_TOKEN` | The Xendit webhook verification token. See step 5. |

### Step 5: Get the Xendit test keys (needed only for GCash)

The Xendit account is shared by the team. The person who owns it should send you the two values **privately** (direct message, not a public chat and never GitHub).

If you own the account:
1. Log in to the Xendit dashboard and make sure **Test mode** is on.
2. **Settings > Developers > API Keys**: generate a secret key with **Write** permission for Money-In. Copy it into `XENDIT_SECRET_KEY`.
3. **Settings > Developers > Webhooks**: find the **Webhook verification token** (you may need to enter your password to reveal it). Copy it into `XENDIT_CALLBACK_TOKEN`.

If you only want to try the app without GCash, leave the placeholder values. Everything except GCash payments will still work.

### Step 6: Create the demo accounts and sample bookings

Still inside the `server` folder:

```bash
npm run seed
```

You should see it finish without errors. Without this step, you cannot log in.

### Step 7: Run the app

You need **two terminals** (three if you use ngrok).

**Terminal 1: the API** (inside `server/`):

```bash
cd server
npm run dev
```

Wait for: `API running on http://localhost:4000`

**Terminal 2: the website** (project root):

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

> Always open the site at `http://localhost:5173` (not `127.0.0.1` and not another computer's address). The API's CORS setting and the Xendit return link both depend on that exact address.

Quick check that the API is alive: open http://localhost:4000/api/catalog. You should see JSON text.

### Step 8: Log in

| Role | Email | Password |
|---|---|---|
| Admin | admin@pastoras.com | admin123 |
| Client | client@pastoras.com | client123 |

These are for local development only.

**Tip:** to use the client and the admin at the same time, log in as one in a normal window and the other in a private/incognito window.

---

## 3. Testing a GCash payment (sandbox)

No real money is used. Xendit is in **test mode**.

1. Log in as the **client** and go to **Book**.
2. Pick an available date, fill in the event details and menu, and on the last step choose **GCash**. The summary should say "Pay now via GCash (full amount)".
3. Click submit. You are redirected to Xendit's checkout page.
4. Choose GCash and use Xendit's **test simulator** to mark the payment as successful.
5. You are sent back to the **Payments** page. The booking should show **Fully paid**.
6. Log in as **admin** > **Payments** to see the transaction under GCash.

If the booking still shows unpaid, wait a few seconds and refresh the Payments page. It asks Xendit for the latest status when it opens.

### How the other payment methods work
- **Cash / Bank Transfer:** the client's 30% down payment is saved as **Pending**. The **admin** opens **Payments** and clicks **Confirm received** once the money is received. Then it counts as paid.

---

## 4. Optional: receive Xendit webhooks with ngrok

A webhook is Xendit telling your server "this payment is paid". Your server runs on `localhost`, which Xendit cannot reach, so you need a public address that points to your computer. ngrok creates one.

**Skip this section** if you are fine with the automatic status check on the Payments page. Do it if you want to demonstrate the webhook.

1. Create a free account at [ngrok.com](https://ngrok.com) and install ngrok (the download page shows the steps for Windows, Mac, and Linux).
2. Add your auth token once (the ngrok dashboard shows the exact command):
   ```bash
   ngrok config add-authtoken <your-token>
   ```
3. With the API running, open a **third terminal** and run:
   ```bash
   ngrok http 4000
   ```
4. Look at the `Forwarding` line. It shows an address like `https://something.ngrok-free.dev`. That is your public address.
5. Test it: open `https://<your-public-address>/api/catalog` in a browser. You should see the same JSON as before.
6. In the Xendit dashboard, go to **Settings > Developers > Webhooks**, find **Invoices paid**, and set the URL to:
   ```
   https://<your-public-address>/api/webhooks/xendit
   ```
   Save it.

Things to know:
- Keep the ngrok terminal open while you test or demo.
- Free ngrok accounts usually get a fixed address, but check the `Forwarding` line each time. If it differs from the one saved in Xendit, update Xendit.
- Xendit accepts one webhook URL per event, so **only one person's tunnel can receive webhooks at a time**. Whoever is presenting should set theirs. Everyone else can still develop, because the Payments page's status check works without ngrok.
- Your `CLIENT_ORIGIN` stays `http://localhost:5173`. ngrok is only for Xendit to reach your API.

---

## 5. Daily commands

Every time you work on the project:

```bash
# Terminal 1: API (inside server/)
npm run dev

# Terminal 2: website (project root)
npm run dev

# Terminal 3 (only if you want webhooks)
ngrok http 4000
```

Stop any of them with `Ctrl + C`.

Make sure PostgreSQL itself is running (it normally starts automatically with your computer).

**After pulling new code from GitHub (`git pull`):**
1. Run `npm install` in the project root and again in `server/` if `package.json` changed.
2. Run any **new** SQL files in `database/` (see "Changing the database").
3. Restart the API (Terminal 1).

---

## 6. Project layout

```
database/        SQL files: tables, starter data, menu dishes, Xendit columns, color motif
server/
  index.js       The API: login, bookings, payments, Xendit, webhook
  db.js          Database connection
  seed-demo.js   Demo accounts and sample bookings (npm run seed)
  .env           Your private settings (not in GitHub)
src/
  App.jsx        Page routing and shared state
  api.js         Every call from the website to the API
  CatalogContext.jsx   Loads menu, rates and add-ons from the API
  pages/client/  Calendar, Booking, Confirmation, My Bookings, Payments
  pages/admin/   Dashboard, Bookings, Payments
```

---

## 7. Changing the database

Do not change tables by hand in pgAdmin only. Put every structure change in a **new numbered SQL file** (for example `database/05_add_something.sql`), commit it, and tell the team to run it.

Prices and menu items can be changed with normal `UPDATE` / `INSERT` statements on the `pricing_rate`, `add_on`, and `menu_item` tables.

To look at your data in pgAdmin: expand **Databases > pastora-catering > Schemas > public > Tables**, right-click a table, and choose **View/Edit Data > All Rows**.

---

## 8. Starting over (wipes your local data)

In the pgAdmin Query Tool on `pastora-catering`:

```sql
DROP SCHEMA public CASCADE; CREATE SCHEMA public;
```

Then repeat **step 3** (all five SQL files, in order) and **step 6** (`npm run seed`).

---

## 9. Troubleshooting

| Problem | Fix |
|---|---|
| `Vite requires Node.js version 20.19+ or 22.12+` | Your Node.js is too old. Install Node 22 LTS, then delete `node_modules` and run `npm install` again. |
| "Cannot reach the server" on the website | The API is not running. Start it in `server/` with `npm run dev`. |
| `password authentication failed` | Wrong password in `DATABASE_URL` in `server/.env`. |
| `database "pastora-catering" does not exist` | Do step 2, and check the name in `DATABASE_URL`. |
| `relation "booking" does not exist` | You skipped step 3 or ran the files in the wrong order. |
| `already exists` errors when running SQL | The files were already run. Use "Starting over". |
| `column "xendit_invoice_id" does not exist` | You did not run `database/04_xendit.sql`. |
| `column "color_motif" does not exist` | You did not run `database/05_color_motif.sql`. Run it, then restart the API. |
| Login fails right after setup | Run `npm run seed` inside `server/`. |
| `psql` is not recognized (Windows) | Use pgAdmin to run the SQL files instead. |
| Port 4000 or 5173 already in use | Close the other program, or change `PORT` in `server/.env` and create a `.env` file in the project root containing `VITE_API_URL=http://localhost:NEWPORT/api`. |
| Requests fail with a CORS error | You opened the site at a different address. Use `http://localhost:5173`. |
| GCash booking does not redirect to Xendit | Check the API terminal for the error. Usually `XENDIT_SECRET_KEY` is missing or wrong, or Xendit is not in Test mode. |
| Paid on Xendit but the booking still says unpaid | Open the **Payments** page again (it re-checks Xendit). If you use ngrok, confirm the webhook URL in Xendit matches your current ngrok address. |
| Webhook shows 401 / "Invalid token" | `XENDIT_CALLBACK_TOKEN` in `server/.env` does not match the token in the Xendit dashboard. Restart the API after editing `.env`. |
| `npm install` errors about a missing package | Run it in **both** the project root and `server/`. |

Any API error is printed in the terminal where `server/` is running. Look there first.

---

## 10. Never commit or share

- `server/.env` (your database password, JWT secret, and Xendit keys) and `node_modules/`. Both are already in `.gitignore`.
- Do not send zip files of the project that include `server/.env`.
- Xendit keys should be shared **privately**. If a key is ever posted publicly, regenerate it in the Xendit dashboard.
- The demo passwords above are for local use only. Change them before any real deployment.
- This project uses Xendit **test mode**. No real money moves, and real payments would need the business to complete Xendit's verification.