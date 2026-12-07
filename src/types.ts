// shared shapes
// movies, shows, and books all go in MediaItem
// goals are separate because a goal is not a title

export type MediaItem = {
  id: string;
  title: string;
  // movie, tv, or book
  type: string;
  // where we found it. tmdb, or just typed in
  source: string;
  externalId: string;
  image: string;
  // want, doing, or done
  status: string;
  // 0 means the rank page has not sorted it yet. smaller number = higher
  rank: number;
  // calendar uses this. "" if they didnt pick a day. yyyy-mm-dd is fine
  plannedDate: string;
  notes: string;
  // firebase uid. empty on the old sample row
  userId: string;
};

export type Goal = {
  id: string;
  userId: string;
  // same type strings as MediaItem
  type: string;
  target: number;
  year: number;
};
