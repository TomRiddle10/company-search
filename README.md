# Company search: find the right company, even when you misspell it

People rarely type a company's name the way it is registered. This page searches 600 made-up
Indian companies by current name, old name or company number, and shows why each result matched.

**Live page:** add your link here
**How to run it:** [RUNNING.md](RUNNING.md)

## What makes it useful

| Problem | What the page does |
|---|---|
| Spelling mistakes and missing spaces | Matches "blupeak textile" and "manthanlogistics" |
| Renamed companies | Searches old names and says when an old name matched |
| Near-twin names | Shows number, state, date and capital, and warns about namesakes |
| Mistyped numbers | Accepts part of a number, up to 2 mistakes, or the letter O for zero |
| "Why is this result here?" | Highlights the matched words |
| Dead ends | Suggests what to try, and says when filters are hiding matches |

It also filters by state and status with live counts, keeps the search in the link so it can be
shared, and works on phones.

## Architecture

    Data                    Search engine           Frontend
    data/companies.csv  ->  search.js           ->  app.js, index.html, styles.css
                            parse, index,           inputs, filters,
                            match, rank             results, messages

### Frontend
Plain HTML, CSS and JavaScript. No framework or build step. `app.js` reads the inputs and draws
the results. Company data is added as text, never as HTML.

### Search engine (the logic layer)
`search.js` contains no page code, so it is tested on its own with Node.

### Backend
There is **no server or database**. The browser downloads the CSV and searches it locally.
This keeps hosting free and suits 600 rows. For FileSure's full register, the search would move
to a server with a search index, and the frontend would request results from it.

## How matching works

1. Text is lower-cased and punctuation removed. "Private", "Limited", "Pvt" and "Ltd" are ignored.
2. Every typed word must match a word in the name: exactly, as a beginning, by sound
   (Kaveria = Kaveriya), or within 1 or 2 letter mistakes. "India" is optional.
3. Names are also compared with spaces removed ("blue peak" = "Bluepeak").
4. Old names rank slightly below current names.
5. Input that looks like a number is matched against company numbers.

## Testing

11 automated tests cover misspellings, old names, namesakes, numbers, empty and very long input,
and one typo in every company name (missing, swapped or wrong letter, checked in the top 10).

## Limits

- Matching rules and score weights are hand-tuned, not learned from real searches.
- Abbreviations ("mfg") and Hindi or other scripts are not handled.
- A CSV row with the wrong number of columns is skipped. A test checks that all 600 load.
