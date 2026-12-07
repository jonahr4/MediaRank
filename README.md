# MediaRank

a place to track movies, shows, books, and games.

## pages

- `/` discover. search and add something to the library
- `/library` everything you saved, plus the rank
- `/calendar` pick a day to watch, read, or play it
- `/goals` counts for the year, like 5 movies
- `/rank` this or that, then the library can show the order

put your name in the owner comment of the component you take.

## setup

1. `npm install`
2. copy `.env.example` to `.env.local`
3. put your mongo connection string in `MONGO_URI` (same steps as the mongo lecture / mp-5)
4. `npm run dev`

mongo helpers are in `src/db.ts`, `src/lib/getAllMedia.ts`, and `src/lib/addMedia.ts`.
the pages do not call them yet, so the app still opens before the database is filled in.

## one media object

a book, a game, a movie, and a tv show are the same object. `type` is just `"book"`, `"game"`, `"movie"`, or `"tv"`. rank, status, the poster string, and the planned day all work the same way. the shape is `MediaItem` in `src/types.ts`. mongo stores it in `mediarank.media`. `id` is the document `_id`, not a separate field.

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

discover searches movies and shows through `/api/poster`, then you pick one and it is saved. a book or a game skips that and saves the title you typed, with an empty image.

```ts
const found: MediaItem = {
  id: "",
  title: "The Last of Us",
  type: "game",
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

for a movie or a show, `/api/poster` calls tmdb and the add button stores that poster url on `image`. put `TMDB_API_KEY` in `.env.local` (a v3 key from themoviedb.org). books and games leave `image` empty. `source` is `"tmdb"` when the poster came from there, and `externalId` is that site's id.

```ts
item.image = "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg";
item.source = "tmdb";
item.externalId = "438631";
```

## status

`status` is `"want"`, `"doing"`, or `"done"`. same three values for every type. the library can filter on it. goals count the ones that are `"done"`.

```ts
item.status = "doing";
```

## ranking

the rank page compares two items and writes a number on `rank`. `0` means it has not been sorted. a smaller number sits higher in the library. a game and a movie can be ranked the same way.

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
