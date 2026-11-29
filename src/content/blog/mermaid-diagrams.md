---
title: "Visualizing system architecture with Mermaid"
description: "Embedding flowcharts, sequence diagrams, and entity relationships in Markdown with Mermaid rendered at build time."
pubDate: 2026-05-08
tags: ["tools", "documentation", "diagrams"]
unlisted: true
---

Sometimes a diagram explains a system faster than prose. I use Mermaid to write diagrams directly in Markdown so they render at build time without external drawing tools or exported PNGs.

Here is how it works on this site.

## Flowcharts

A basic deployment flow:

```mermaid
flowchart TD
    A[Developer Push] --> B{CI/CD Check}
    B -->|Pass| C[Build Site]
    B -->|Fail| D[Notify Error]
    C --> E[Deploy to Cloudflare Pages]
    E --> F[Live Site]
    D --> G[Fix & Retry]
    G --> A
```

## Sequence diagrams

How a request moves through the stack:

```mermaid
sequenceDiagram
    participant U as User
    participant C as Cloudflare
    participant P as Cloudflare Pages
    participant A as Astro

    U->>C: HTTPS Request
    C->>P: Forward Request
    P->>A: Serve Static Files
    A-->>P: HTML/CSS/JS
    P-->>C: Response
    C-->>U: Cached Response
```

## Entity relationships

A simplified data model:

```mermaid
erDiagram
    POST ||--o{ TAG : has
    POST {
        string title
        date pubDate
        string description
        string content
    }
    TAG {
        string name
    }
```

## Why diagrams as code

Keeping diagrams in Markdown has practical benefits:

- **Version controlled.** Changes live in git alongside the text.
- **Diffable.** Pull requests show exactly what changed in a diagram.
- **Plain text.** Any editor works, with no proprietary file format.
- **Selectable text.** Each diagram renders as an inline SVG.

Because this site uses Astro with `rehype-mermaid`, the diagrams render during the build and ship as static SVGs with no client-side JavaScript.
