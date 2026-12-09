# Editing the LANGITMALAM website (no code)

All the words, books, prices and links on the site live in two files:

- `content/books.json` – the books
- `content/site.json` – everything else (intro, announcements, reader quotes, feedback link, about text, footer)

You don't edit those files by hand. You use **Pages CMS**, a free editor that works in your phone's browser.

## First time only (about 3 minutes)

1. Open **https://app.pagescms.org** on your phone or computer.
2. Tap **Sign in with GitHub** and sign in as **langitmalam** (not a personal account).
3. When it asks, **install the Pages CMS GitHub App**. Choose **Only select repositories** and pick `langitmalam.github.io`.
4. Open `langitmalam/langitmalam.github.io` in Pages CMS. Make sure the branch at the top says **main**.

Privacy check (do this once): on GitHub go to **Settings → Emails** and tick **Keep my email addresses private**. Then your saves show only a hidden GitHub address.

## Every time you edit

1. Open app.pagescms.org and the repository.
2. Pick **Books** or **Site settings & text** on the left (on a phone, tap the menu icon).
3. Change what you need and tap **Save**.
4. Wait 1–2 minutes, then refresh the website. That's it.

Each save is kept in GitHub's history, so a mistake can always be undone.

## Common jobs

**Add a new book**
1. Books → scroll to the bottom of the list → tap the **Add** button.
2. Fill in Title, Pen name, Language, Genre, Short description and Hook quote.
3. **Cover image**: tap it and upload a JPG or PNG under 1 MB, portrait shape. (If your cover is bigger, shrink it first at https://squoosh.app, choose "MozJPEG", quality 80, width about 720.)
4. Upload only the **sample** under **Free sample PDF** (the first chapter or two, ending with a Ko-fi page; file name ending in `-sample.pdf`) and paste the book's Ko-fi link. **Never upload a full book PDF**: anything in this repository is public.
5. Save.

**When your Ko-fi listing is live** (switch a book from "Coming soon" to on sale)
1. Books → open the book.
2. Paste the listing's link under **Ko-fi link**.
3. Set **Ko-fi status** to **On sale on Ko-fi**.
4. Check **Price** matches the price on Ko-fi → Save.

While **Ko-fi status** is **Coming soon on Ko-fi**, the book's Buy button is a non-clickable note saying "Coming soon on Ko-fi" ("Akan datang di Ko-fi" for the Malay book), and the price shows as "Launch price: USD …". The reader does the same.
- The hero's "Special editions coming soon to Ko-fi" note turns back into the **Visit the Ko-fi shop** button once **every** book shown is on sale.
- The last page inside each sample PDF is a fixed page, not controlled by this setting. When the listings are live, that page needs a new version with the Ko-fi link.

**Change the ringgit price**: Books → open the book → edit **Price in ringgit (approx.)** → Save. Use a whole number, e.g. 12. The site shows it as "$2.99 · ≈ RM12". The small note under prices ("Paid in USD via Ko-fi; RM is approximate.") is under Site settings & text → **Note under prices**.

**Change a price or a Ko-fi link**: Books → open the book → edit **Price** or **Ko-fi link** → Save. Keep the price the same as on Ko-fi. Leave Price empty to hide it.

**Hide a book for a while**: open it and switch off **Show on the website**.

**Change the order of books**: drag the books in the list. The site shows them in the same order, and the first three also appear in the big cover display at the top of the home page.

**Edit the intro, about or footer text**: Site settings & text → edit → Save. In the About text, leave an empty line between paragraphs.

**Add an announcement** (the thin banner under the menu): Site settings & text → Announcements → add one → write the text → Save. Switch **Show** off to hide it later.

**Add a reader quote (Echoes)**: Site settings & text → Echoes → add. Only use words readers left anonymously, and never a real name.

## Keep it anonymous

Don't type a real name, personal email, phone number, workplace or location into any field, and check that PDFs and images don't show them either. Everything you save here is public.

## What still needs code

Link-preview text for WhatsApp/X (the `og:` lines at the top of `index.html`), the colours and the layout. Ask for help with those.
