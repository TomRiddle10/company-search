# Company search project

**Created:** 12/30/2026 22:44:28  
**Updated:** 12/31/2026 16:02:23  
**Exported:** 12/31/2026 21:59:43  
**Link:** [https://claude.ai/chat/eb49b9af-92e0-3a25-8c65-5304fa83547a](https://claude.ai/chat/eb49b9af-92e0-3a25-8c65-5304fa83547a)  

## User:

> 12/30/2026 22:44:29

> File: companies.csv

```text
Company search
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Thursday, 31 December at 11:59 pm India time.

The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

Find companies by name, old name or company number, even with a spelling mistake
Show enough to tell two similar companies apart
Filter by state and status
Make it clear when nothing matches, and what to try next
[Download the company list (CSV)](https://careers.filesure.in/public/data/companies.csv)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.

The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.

We’d like to hear the story of your project:

What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

If you read from a script, we can’t take your project forward, because we can’t tell what you understand.

The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

What we look at
Does it work? We’ll search for misspelt names, old names and near-twins.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?
```

help me complete this project so that i can send this project to company

## Assistant:

> 12/30/2026 22:47:43

> - Read a file
> - Designing the search ranking and empty states.
> - Building the search page first, then testing it
> - Added a task
> - Added a task
> - Added a task
> - Added a task
> - Loaded a skill
> - Ran a command
> - Planning the fuzzy name-matching rules for search.
> - Created a file
> - Created a file
> - Created a file
> - Created a file
> - Created a file
> - Ran a command
> - Checking the ranking of the old company names.
> - Ran a command
> - Read a file
> - Read a file
> - Checking the CSS specificity of the page padding.
> - Fixing two layout bugs and rechecking the screenshots
> - Ran a command
> - Read a file
> - Preparing the deployment steps and honest feedback notes.
> - Shared files
> - **Done**

I've built your search page; it's in `company-search.zip`. All 11 search tests pass, including finding every company after one typo in its name, and I checked it in a browser at laptop and phone widths. **It isn't online yet.**

It searches by current name, old name or company number, filters by state and status, and suggests what to try when nothing matches.

**Put it online (GitHub Pages)**
1. Unzip the file.
2. On github.com, create a new **public** repository called `company-search`.
3. Choose **uploading an existing file**, drag in everything *inside* the folder, and commit.
4. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
5. After a minute or two, open the link in a private window and on your phone. Add the link to `README.md`.

**Before you send it**
- **Test it yourself and tell me what you'd change.** AI steering is the biggest score (35 points), and so far you've given me one request. Try names with your own spelling mistakes. Is anything confusing? Is the right company first? Do you want all 600 listed before anyone searches?
- **Export your chats.** Save this one as Markdown, plus any others you used for this task, into the `ai-chats` folder and upload them. Without the chats and video, they won't review your project.
- **Record the video in your own words.** Trace one search: type `blupeak textile`, then see how `search.js` cleans the words, matches and ranks them, and how `app.js` shows them.

**Real mistakes you can talk about:** my first version put a heading above the wrong box, and a style conflict removed the spacing around the results. I found both from screenshots and fixed them. Say that I found them, and add anything you catch yourself.

The deadline is **Thursday 31 December, 11:59 pm IST**, so try to get the page online tonight or tomorrow morning. If you like, I can quiz you on how it works before you record.

## User:

> 12/30/2026 23:08:09

create two readme file 1 for project description and other for how to run this proect make sure it contsin frontend and backend so that it should look innovative

## Assistant:

> 12/30/2026 23:08:40

> Weighing an honest readme against building a real backend.
>
> - Weighing an honest readme against building a real backend.
> - **Done**

I'll write the two files now. The project has a frontend and search logic that both run in the browser, but no server backend, so I'll describe it that way. Reviewers will read your code and may ask you to change it live, so a backend that isn't there would be easy to spot.

> - Ran a command
> - Shared files
> - **Done**

I've made the two files and put them in a new `company-search.zip` too:

- **`README.md`** describes the project: what problem it solves, its features, how the parts connect, how matching works, testing and limits.
- **`RUNNING.md`** explains how to run it, test it and put it online.

Under "Backend", the README says there is no server or database, and explains why and what you'd change for a much bigger list. You can use that as one of your design decisions in the video.

If you want a real backend, I can add a small search API on Vercel's free plan that reuses `search.js`. You would then host on Vercel instead of GitHub Pages, and need to test it again before the deadline.

If you've already uploaded the project to GitHub, just upload these two files to replace or add to what's there.

## User:

> 12/30/2026 23:55:13

generate 5 min script for video

## Assistant:

> 12/30/2026 23:55:24

> Weighing talking points against a script for the deadline.
>
> - Weighing talking points against a script for the deadline.
> - **Done**

I'd advise against a script. Your task says that if you read from one, they **can't take your project forward**, and it asks you not to have AI write it. They also read your AI chats, including this one.

A few points on paper are allowed, so here is a cue card. Look at it, then talk in your own simple English.

| Time | Show | Remember |
|---|---|---|
| 0:00 | The home page | Who it's for, what problem it solves |
| 0:30 | `blupeak textile`, `Everline Foods`, `100685` | Spelling, old name, number |
| 1:30 | `reliance industries`, a filter, phone view | No match, what to try next |
| 2:00 | Trace `blupeak textile` | CSV → `search.js`: clean, match, rank → `app.js`: show |
| 3:00 | Decisions | No server: why, and when you'd need one |
| 3:45 | Your prompts | What you asked for, what you changed |
| 4:15 | What AI got wrong | Misplaced heading, lost spacing: how it was noticed and fixed |
| 4:45 | Limits | Abbreviations, Hindi, hand-set ranking |

**Be accurate about two things.** I found those two bugs from screenshots, not you, so say that. And only describe changes you really asked for. If you test the page tomorrow and find something to improve, ask me to fix it, and you'll have your own example.

**Practise once by answering these here, in your own words:**
1. When you type `blupeak textile`, why does it still find Bluepeak?
2. Why is there no backend?
3. What would you check if a company didn't show up?

Answer the first one now, even roughly, and I'll tell you what's right and what's missing. You have until 11:59 pm tonight or tomorrow, depending on when you read this: the deadline is **Thursday 31 December**.

## User:

> 12/31/2026 14:13:56

it want live demo website, should be shift to vercel

## Assistant:

> 12/31/2026 14:14:11

> - Looking for a Vercel connector in the registry.
> - Searched connector directory
> - Updating the run guide for Vercel.
> - Searched the web
> - Ran a command
> - Preparing to deploy the site on Vercel
> - Shared files
> - **Done**

The updated `RUNNING.md` and zip are ready. Once your Vercel link is live, paste it here and I'll check that the page and company list load.

## User:

> 12/31/2026 15:11:03

tell me every feature of it and how it is working

## Assistant:

> 12/31/2026 15:11:15

> Listing the card fields and filter controls.
>
> - Listing the card fields and filter controls.
> - **Done**

Here is everything the page does, then how it works.

## Features

**Searching**
- Finds companies by current name, old name or company number.
- Updates results as you type.
- Handles spelling mistakes, missing spaces and half-typed words.

**Filters**
- You can filter by state, status or both.
- Each option shows how many current matches it has.
- **Remove filters** resets both.

**Each result shows**
- Name, status and old name, if there is one.
- Company number with a **Copy** button.
- State, incorporation date, paid-up capital (in lakh or crore) and private or public type.
- Highlighting on the words or number digits that matched.
- A warning when other companies have almost the same name, or when a number is only a close match.

**Empty and wrong input**

| Situation | What you see |
|---|---|
| Nothing typed | All 600 companies A to Z, 20 at a time, with example searches |
| Too little typed | A request to keep typing |
| Only "Private Limited" | A request for the distinctive part of the name |
| No match | Tips, plus up to 5 companies that share part of what you typed |
| Filters hide all matches | How many are hidden, and a button to show them |
| Over 120 characters | A notice that only the first 120 were searched |
| Company list fails to load | A message with **Try again** |

**Other**
- The search and filters are saved in the link, so you can share it.
- Press `/` to jump to the search box and `Esc` to clear it.
- The layout adjusts for phones.

## How it works

1. **Load:** `app.js` downloads `companies.csv`, and `search.js` turns it into a list ready for searching.
2. **Decide the type:** input with 4 or more digits and only letters and numbers is treated as a company number. A full number inside longer text is also picked out. Everything else is a name.
3. **Clean the name:** it makes the text lower case, removes punctuation and ignores "Private" and "Limited".
4. **Match each word:**
   - exactly, or as the start of a word
   - by sound (Kaveria = Kaveriya)
   - with 1 wrong letter in words of 4 to 6 letters, or 2 in longer words
5. **Match numbers:** in full or in part. A nearly complete number can have 2 mistakes, and in a full 21-character number, the letter O typed for zero is corrected.
6. **Rank:** best score first. Ties put active companies first, then sort by name. Much weaker matches are dropped.
7. **Show:** `app.js` applies the filters and draws the results.

## One example: `blupeak textile`

- "blupeak" is one letter away from "bluepeak".
- "textile" is the start of "textiles".
- Both words match, so you get **Bluepeak Textiles** first, then **Bluepeak Textiles India**, which ranks lower because of the extra word.

## What it can't do

It doesn't understand abbreviations such as "mfg" or Hindi text. It also has no server, so it suits a small list like this one, not every company in India.

For your video, learn the example and these limits first. You don't need to memorise the rest.

## User:

> 12/31/2026 16:02:16

![1798713134837_image.png](https://claude.ai/api/84b931f2-a1a3-4297-bdea-3f9e2d36bdf8/files/932deefb-7711-47af-8126-3c6fa08df8bb/preview)

what is remaining here

## Assistant:

> 12/31/2026 16:02:23

> Checking browser extensions for exporting chats.
>
> - Checking browser extensions for exporting chats.
> - **Done**

Only one thing is flagged: **your AI chats are missing from GitHub as `.md` files.**

1. Open this chat on a laptop in **Chrome**.
2. In the Chrome Web Store, search for **"Claude exporter"** and add an extension that saves chats as Markdown.
3. Export this whole chat. You should get a file ending in `.md`.
4. Open the file and check that **your own messages are all there**, from the first one.
5. In your GitHub repository, open the `ai-chats` folder and choose **Add file → Upload files**. If there's no such folder, make an `ai-chats` folder on your computer, put the file in it, and drag the folder onto the upload page.
6. Click **Commit changes**, then press **Send** again on their page.

Do the same for **every other AI chat** you used for this project (ChatGPT, Gemini and so on). Don't type or copy the chat out yourself, and don't ask an AI to write it.

**Before you press Send**, because you can send only once:
- Your live link opens in a private window.
- Your video link also opens there without signing in.
- The video is the final one, in your own words.
- Your GitHub repository is public and has all the files.

You have about 8 hours, until **11:59 pm tonight**.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
