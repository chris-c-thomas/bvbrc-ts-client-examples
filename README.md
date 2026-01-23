# BV-BRC TypeScript Client Examples

This project demonstrates using the `bvbrc-ts-client` to access the BV-BRC Data API.

## Overview Example

```bash
npm start
```

## Individual Detailed Examples

```bash
# Basic queries - fetching genomes and simple queries
npm run basic

# Genome analysis - detailed genome exploration
npm run genome

# AMR analysis - antimicrobial resistance data
npm run amr

# Taxonomy navigation - exploring taxonomic hierarchy
npm run taxonomy

# Feature queries - working with genome features
npm run features

# RQL builder - type-safe query construction
npm run rql

# Pagination - handling large result sets
npm run pagination

# Run all (note: large text output)
npm run all
```

## Example Files

| File | Description |
|------|-------------|
| `src/index.ts` | Main entry point with overview of all features |
| `src/examples/basic-queries.ts` | Simple get and query operations |
| `src/examples/genome-analysis.ts` | Detailed genome exploration |
| `src/examples/amr-analysis.ts` | Antimicrobial resistance data queries |
| `src/examples/taxonomy-navigation.ts` | Navigating the taxonomy hierarchy |
| `src/examples/feature-queries.ts` | Working with genome features |
| `src/examples/rql-builder-demo.ts` | Using the type-safe RQL builder |
| `src/examples/pagination-demo.ts` | Handling paginated results |
