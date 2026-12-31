# How to run this project

## You need
- A web browser
- Python 3, to serve the page locally
- Node.js 18 or newer, only to run the tests

There is nothing to install, no build step and no server backend to start.

## Run it on your computer

    git clone <your repository link>
    cd company-search
    python3 -m http.server 8000      # on Windows: py -m http.server 8000

Open http://localhost:8000. Press Ctrl+C to stop.

Do not double-click `index.html`. Browsers block it from loading the company list that way.

## Run the tests

    node --test

## Try these searches

| Type | What it shows |
|---|---|
| `blupeak textile` | Spelling mistakes |
| `Everline Foods` | Finding a company by its old name |
| `100685` | Part of a company number |
| `Manthan Logistics` | Companies with the same name |
| `reliance industries` | The no-match screen |

## Put it online (Vercel)

1. Upload all the files to a public GitHub repository.
2. On vercel.com, sign in with GitHub and choose **Add New > Project**.
3. Import the repository.
4. Set **Framework Preset** to **Other**. Leave the build settings empty. `index.html` must be
   in the root directory you select.
5. Choose **Deploy**.
6. Share the project's main domain and check that it opens in a private window.

## Files

| File | Purpose |
|---|---|
| `index.html`, `styles.css` | Page layout and design |
| `app.js` | Inputs, filters and drawing results |
| `search.js` | Matching and ranking |
| `data/companies.csv` | Company list |
| `tests/search.test.js` | Search tests |
