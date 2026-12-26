# Wedding gallery demo

One wedding, 10 guests, 5 GB, 14 days. In the studio's own black and gold look, in English (default), Dutch, French and German.

## Try it on your computer (no accounts needed)

You need Node.js 22 or newer from https://nodejs.org

    npm install
    npm run dev

Open http://localhost:3000. The studio password is `demo`. Files stay in the `.data` folder; delete that folder to start again.

## Put it online

1. **Supabase:** create a project. Open **SQL Editor > New query**, paste all of `supabase/schema.sql`, press **Run**.
2. **Backblaze B2:** create a bucket set to **Private**. Then create an **Application Key** for that bucket only, with **Read and Write**. Copy the key right away, because it is shown once. The endpoint is on the bucket's card.
3. **GitHub:** put this folder in a new **private** repository.
4. **Vercel:** choose **Add New > Project**, pick the repository, and add every line from `.env.example` with your values. Press **Deploy**.
5. **Allow uploads:** copy `.env.example` to `.env.local`, fill in the four `B2_` lines, then run this with your own address:

       npm run storage -- https://your-app.vercel.app

6. Open the site, sign in with `TEAM_PASSWORD`, and create the wedding. **The 14 days start at that moment.**

Never send anyone the values from `.env.local`.

## Change the limits

Change the value in **Vercel > Settings > Environment Variables**, then press **Redeploy**.

| Setting | What it does |
|---|---|
| `DEMO_ON=false` | Closes the demo for everyone |
| `DEMO_DAYS=21` | Gives them more days |
| `MAX_GUESTS`, `MAX_TOTAL_MB`, `MAX_FILE_MB` | Limits |

Seven days after the demo ends, the files, guests and history are deleted by the daily clean-up. It needs `CRON_SECRET`.

## Who sees the studio's photos

The couple chooses for photos and for video, or for one file: **Only us**, **Private** (guests look, but can't save) or **Open** (guests save and share). Until they choose, guests see nothing from the studio.

Guest photos have the same three choices and start as **Private**. Guests can always save their own uploads, and can ask to be removed from any photo, which hides it at once. After a report, the app writes the text for TikTok or Instagram.

To go back to the first version, set `PRIVACY_MODE=old` in Vercel and press **Redeploy**. Files marked "Only us" then become **Private**, so guests can see them.

If you set up the database before this change, run `supabase/update-1.sql` and then `supabase/update-2.sql` once.

## Change the look

Colors and fonts are at the top of `app/style.css`. The studio name and logo are in `lib/brand.ts` and `public/logo.png`. The welcome photos (`intro-1.jpg`, `intro-2.jpg`) and the card photo (`card.jpg`) are in `public`. All text is in `lib/text.ts`.

## What the demo does not protect

- It runs in a browser, so screenshots are not blocked. A person with technical skills can also save a private video while they are allowed to watch it.
- After Freeze or Stop, a video that is already open can keep playing for up to 30 minutes, and a download that has started can finish.
- Guest emails are not checked with a confirmation message, so a frozen person could come back with another email on another phone.
- Photos carry the word DEMO. Videos do not.

These are the jobs of the phone apps and the full version.
