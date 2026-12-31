# Major Concrete Solutions website

Static site for [majorconcretetx.com](https://majorconcretetx.com/), served by GitHub Pages.

## Google reviews carousel

The homepage carousel reads `/data/reviews.json`. No Google Places API key is used. The current file holds 24 five-star Google reviews copied verbatim from the Google Business Profile on December 30, 2026.

Each review object should use this shape:

```json
{
  "name": "First L.",
  "rating": 5,
  "text": "Verbatim review text from the Google Business Profile.",
  "town": "Rockwall",
  "date": "2026-12-01"
}
```

Rules:

- Copy review text verbatim from the Google Business Profile.
- Do not invent reviews, ratings, or names.
- Do not edit, shorten, or correct review text in the JSON. The carousel may visually truncate long reviews with a Read more button.
- If the array is empty, the site shows a “Read our reviews on Google” card instead of fake quotes.

The rating badge is a fixed snapshot: **Rated 4.9 on Google · 30 reviews** as of December 30, 2026. Update that wording in the HTML if the public rating changes.

## Local preview

```bash
python3 -m http.server 8001
```
