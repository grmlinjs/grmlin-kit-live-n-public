# scrapyard

Features you've removed from the app, kept here so you can change your mind. The app never loads
anything in this folder, and the Docker image leaves it out.

```bash
bun run grm:scrap <id>     # app/modules/<id> (and content/<id>) → scrapyard/<id>/, switched off, checked
bun run grm:restore <id>   # back into the app
```

Delete a folder here when you're sure you don't want it. Its database tables are never touched:
drop them with a migration if you want them gone (see the Database page at docs.grmlin.org).
