# All-Industry Firm Differentiation Explorer

Static HTML dashboard for the all-industry extension.

## Coverage

- Manufacturing and non-manufacturing firm-years with available keywords and BERT embeddings.
- **49,098 firm-years / 5,029 firms / 87 industries**
- Years: 2009–2024
- Industries: 31 manufacturing CSRC 2-digit codes plus 56 non-manufacturing codes
- Group count: **1,189 year-industry groups**

This is a navigation-oriented research prototype, not a substitute for the paper's validation tables. The 2D projection is a global UMAP approximation.

## How to open

Double-click `index.html`; all assets are local.

Or, if a local server is preferred:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Views

### Product space

- Use the Industries checklist to select one or more industries. Use Select all or Clear to change the selection.
- Select a year.
- Colour by industry or by centrality.
- Hover for firm code/industry; click to inspect a firm.

### Ego network

- Choose a focal firm from the product-space view or use the Search button next to the firm search field.
- Peer set: within the focal firm's own industry or global top peers.
- Filter peer industries with the peer-industry checklist.
- Select up to 20 peers.
- Edge width is fixed; colour and opacity encode similarity. Exact similarities are shown in the table.

### Industry overview

- Firm count, group count, mean centrality.
- Centrality distribution and industry summary table for the selected year and industries.

### Firm trajectory

- Centrality over time and product-space path for a selected firm.

## Data notes

- Manufacturing keywords: DeepSeek `BusinessKeywords_DS`.
- Non-manufacturing keywords: DeepSeek non-manufacturing extraction.
- Embeddings: BERT-base-Chinese, L2-normalized.
- Centrality: sum of mean-centered cosine similarities within a year-industry group.
- Ego candidates are precomputed top-20 within-industry and top-20 global peers. Global candidates are selected from the global UMAP neighbourhood and scored with exact BERT cosine similarity.
- No MD&A full text is included.
- Public stock codes are shown by default; use the anonymize toggle for `F0001`-style IDs.

## Files

```text
html/
  index.html
  style.css
  app.js
  assets/plotly.min.js
  data/dashboard_data.js
```
