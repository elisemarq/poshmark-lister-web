# Listing Writer 🪄 (Poshmark edition)

A free, self-hosted web app for resellers. **Dump in a pile of item photos →
it sorts them into separate items → writes a full Poshmark listing for each
one — title, description, condition notes, size, brand, category, and a
suggested price.** Runs as your own private website on Vercel; works on your
computer and your phone.

It's **bring-your-own-key**: you plug in your own Anthropic (AI) key, so
you're in full control and there's no middleman.

---

## Why no "Post to Poshmark" button

Unlike eBay, **Poshmark does not offer a public API**, and their terms of
service prohibit third-party tools from automating account actions like
posting listings. So this app does the smart part — sorting your photos and
writing the listing copy — and then hands you a one-tap "Copy everything for
Poshmark" button. You paste that into the Poshmark app or site yourself when
you tap **Sell**. It's a few extra seconds per item instead of full
automation, but it keeps you safely inside Poshmark's rules.

---

## What it does

- 📸 Upload a whole batch of photos at once
- 🔀 Auto-sorts them into separate items (group → verify → un-split)
- 🏷️ Assigns bin/SKU codes so you can find items later (e.g. `K42-A`, `K42-B`)
- 🤖 Writes a Poshmark-ready title (≤50 characters), description, condition
  notes, size, brand, color, material, category suggestion, and price
- ✍️ Everything is editable before you list
- 📋 One-tap copy of the whole listing, formatted to paste straight into
  Poshmark's Sell form
- ☑️ Check items off as "listed" so you can track progress through a big batch
- 📋 Or export everything as CSV / JSON for your own records
- 🔒 Your key lives in an environment variable, never in the code

---

## What you'll need (all free to start)

1. **An Anthropic API key** — the AI that writes listings. Get one at
   <https://console.anthropic.com/> (you pay Anthropic per use; pennies per item).
2. **A Vercel account** — free hosting. <https://vercel.com/>
3. **Node.js** installed on your computer — <https://nodejs.org/> (the "LTS" version).

> There are two ways to set this up. **Not a coder? Use the Quick Start.**
> Comfortable in a terminal? Skip to *Setup for developers*.

---

## 🚀 Quick Start (no coding required)

You can get your own copy running without ever opening a terminal.

**1. Make your free accounts and grab your key.**
   - Anthropic key at <https://console.anthropic.com/> → "API Keys" → create one (starts with `sk-ant-`).
   - A Vercel account at <https://vercel.com/> — sign up **with GitHub** (it'll make a free GitHub account too if you don't have one).

**2. Deploy your own copy in a few clicks.**
   Push this folder to your own GitHub repo, then import it at
   [vercel.com/new](https://vercel.com/new). When Vercel asks for
   **Environment Variables**, paste in your `ANTHROPIC_API_KEY` (and ideally
   `APP_SECRET` — see below). Click **Deploy** and wait about a minute —
   you'll get a web address like `https://your-app.vercel.app`.

**3. Bookmark your app** on your computer and add it to your phone's home
   screen. You can start sorting and writing listings immediately.

---

## Setup for developers (command line)

### 1. Get the code, install dependencies
```bash
cd hahm-ebay-lister-main
npm install
```

### 2. Try it locally
Create a file called `.env.local` (copy from `.env.example`) and add your
Anthropic key:
```bash
cp .env.example .env.local
# then edit .env.local and set ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```
Open <http://localhost:3000>. You can sort and write listings right away.

### 3. Deploy to Vercel
```bash
npm i -g vercel     # one time
vercel login        # one time
vercel --prod       # deploys; gives you a URL like https://your-app.vercel.app
```
Then add your environment variables in the Vercel dashboard
(**Project → Settings → Environment Variables**) and redeploy with
`vercel --prod`.

> Prefer no terminal? You can also push this repo to GitHub and import it at
> vercel.com → "Add New Project", then add the env vars there.

---

## Using it day to day

1. Upload all the photos for a whole batch of items at once (front, back, tag,
   close-ups — mix them all together).
2. The app sorts them into separate items automatically. Check the groupings,
   rename anything, move a stray photo if it landed in the wrong group.
3. Tap **Write all listings**. Each item gets a title, description, condition
   notes, size, brand, color, material, a Poshmark category suggestion, and a
   suggested price.
4. Edit anything you want directly in the card.
5. Tap **Copy everything for Poshmark**, open the Poshmark app, tap **Sell**,
   add the same photos, and paste. Set size/brand/category using the details
   shown on the card (Poshmark's own pickers want these as structured fields,
   not free text).
6. Check the "Mark as listed" box once it's live so you can track progress
   through a big batch.
7. When you're done, download a CSV or JSON of the whole batch for your own
   records (handy for tracking inventory, cost basis, etc.).

---

## Environment variables

| Variable | Required | What it is |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | Your Anthropic API key (writes the listings) |
| `APP_SECRET` | strongly recommended | Access code protecting the AI endpoints so strangers can't spend your Anthropic credits. The app asks for it once per device and remembers it. |

**Never commit real keys.** `.env.local` is gitignored; production keys live in
Vercel only.

---

## How it works (for the curious)

```mermaid
flowchart TD
    U["🧑 You — browser / phone<br/>(photos resized client-side)"]
    subgraph V["Your app on Vercel (Next.js)"]
        S["/api/sort<br/>group → verify → un-split"]
        A["/api/analyze<br/>write one listing"]
    end
    AN["Anthropic API<br/>(your key)"]

    U -->|"all photos (thumbnails)"| S
    U -->|"one item's photos"| A
    S --> AN
    A --> AN
```

- **Frontend** (`app/`): the upload → sort → review → write → copy wizard.
  Photos are shrunk in your browser before upload.
- **`/api/sort`**: groups photos into items (AI), with verify + un-split passes.
- **`/api/analyze`**: writes a listing for one item from its photos.
- **Stack**: Next.js (App Router) + TypeScript, deployed on Vercel. Nothing is
  stored server-side; photos are used to build listings and discarded.

---

## Costs

- **Anthropic**: a few cents per item (sorting + writing). You set your own key.
- **Poshmark**: normal Poshmark selling fees apply to items you list (20% on
  sales $15+, flat $2.95 below $15).
- **Vercel**: free Hobby tier is plenty for personal use.

---

## License

**Functional Source License (FSL-1.1-MIT)** — see [LICENSE](LICENSE).

In plain English: **free to use, modify, and self-host** — including for your
own reselling business. The one thing you *can't* do is sell this software or
offer it as a competing paid product/service. Two years after each release,
that restriction lifts and it becomes plain MIT. Use it, fork it, share it —
just don't resell it.
