# Hero open-data extracts

Real, openly licensed CSV extracts for the 20 house heroes.

Rebuild (network required):

```bash
python3 scripts/seed-marketplace/build-extracts.py
```

Then regenerate SQL and upload:

```bash
npm run seed:heroes -- --emit-sql
npm run seed:heroes -- --upload
```

See `internal/hero-open-extracts-provenance.md` in the Project store for per-listing source + license notes.
