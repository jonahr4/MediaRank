# MediaRank

a place to track movies, shows, and books.

## pages

- `/` discover. search and add something to the library
- `/library` everything you saved, plus the rank
- `/calendar` pick a day to watch or read it
- `/goals` counts for the year, like 5 movies
- `/rank` this or that, then the library can show the order

put your name in the owner comment of the component you take.

## setup

1. `npm install`
2. copy `.env.example` to `.env.local`
3. put your mongo connection string in `MONGO_URI` (same steps as the mongo lecture / mp-5)
4. `npm run dev`

mongo helpers are in `src/db.ts` and `src/lib/`. the app needs `MONGO_URI` set or it will not start.

## one media object

a book, a movie, and a tv show are the same object. `type` is just `"book"`, `"movie"`, or `"tv"`. rank, status, the poster string, and the planned day all work the same way. the shape is `MediaItem` in `src/types.ts`. mongo stores it in `mediarank.media`. `id` is the document `_id`, not a separate field.

```ts
const item: MediaItem = {
  id: "6afe16ca554654c4a92ac638",
  title: "Dune",
  type: "movie",
  source: "tmdb",
  externalId: "438631",
  image: "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg",
  status: "want",
  rank: 0,
  plannedDate: "",
  notes: "",
  userId: "",
};
```

a book is the same thing with a different type. nothing else changes. `userId` is the firebase uid of whoever saved it.

```ts
const book: MediaItem = {
  id: "",
  title: "Dune",
  type: "book",
  source: "",
  externalId: "",
  image: "",
  status: "want",
  rank: 0,
  plannedDate: "",
  notes: "",
  userId: "",
};
```

## adding media

`addMedia(title, type, image, source, externalId, userId)` inserts one `MediaItem` into `media`. image, source, and externalId can be empty. status starts as `"want"` and rank starts at `0`. there is already one sample row in the collection, the Dune movie above.

## discover search

discover searches movies and shows through tmdb, and books through open library. click a poster to see the summary, then add it.

```ts
const found: MediaItem = {
  id: "",
  title: "Dune",
  type: "book",
  source: "",
  externalId: "",
  image: "",
  status: "want",
  rank: 0,
  plannedDate: "",
  notes: "",
  userId: "",
};
```

## poster / tmdb

for a movie or a show, `/api/poster` calls tmdb and the add button stores that poster url on `image`. put `TMDB_API_KEY` in `.env.local` (a v3 key from themoviedb.org). book covers come from open library, so they do not need a key. `source` says where it came from, and `externalId` is that site's id.

```ts
item.image = "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg";
item.source = "tmdb";
item.externalId = "438631";
```

## status

`status` is `"want"`, `"doing"`, or `"done"`. same three values for every type. the library shows them as "want to watch / watching / watched" (or read for books), and you change it from the dropdown on each item. goals count the ones that are `"done"`.

the library has two rows of filter buttons: status (all, want, in progress, done) and type (all types, movies, shows, books). each button shows how many items match.

status and rank are tied together. only a `"done"` item can have a rank. if you move a ranked item back to `"want"` or `"doing"`, its rank goes back to `0`. `updateMediaStatus` does this and then calls `compactRanks`.

```ts
item.status = "doing";
```

## ranking

the rank page compares two items of the same type and writes a number on `rank`. `0` means it has not been sorted. a smaller number sits higher in the library. a book and a movie are ranked separately, so each type has its own #1. only `"done"` items show up on the rank page, because you cannot rank something you have not finished.

the library groups items by type (movies, shows, books). inside a type, ranked items come first in rank order. a done item shows "#2 in Movies", a done item with no rank shows a link to the rank page, and anything else says "finish it to rank it".

ranks stay `1..n` with no gaps. `src/lib/compactRanks.ts` clears the rank on anything not done and renumbers each type in order. it runs after a status change, after a delete, and when the rank page loads (through `src/lib/tidyRanks.ts`), so deleting #2 moves #3 up to #2.

```ts
item.rank = 1;
```

## calendar

the calendar page sets `plannedDate` to a `yyyy-mm-dd` string. `""` means no day yet.

```ts
item.plannedDate = "2026-11-20";
```

## goals

a goal is not a `MediaItem`. it is a `Goal` in the `goals` collection: a type, a target count, a year, and a `userId`. one goal per type per year.

```ts
const goal: Goal = {
  id: "",
  userId: "",
  type: "movie",
  target: 5,
  year: 2026,
};
```

`addGoal(type, target, year, userId)` saves one. `getAllGoals(userId)` gets that person's goals. `countDone(userId)` counts their `"done"` media by type, like `{ movie: 3 }`, and that is the progress.

a finished goal is worth `target * 10` points.

media has no finish date yet, so every done item counts, not just ones from that year.

## auth

sign in with Google from the header. that uses Firebase Auth, not a password we store. `addMedia` refuses to save if there is no uid, and it writes `userId` on the media document. `getAllMedia(userId)` only returns that person's rows. goals store `userId` the same way. Google has to be enabled under Firebase Authentication or the popup fails.
