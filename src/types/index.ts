import { t } from "elysia";

export interface ThumbnailItem {
  url: string;
  width?: number;
  height?: number;
}

export interface ArtistRef {
  id?: string;
  name: string;
}

export interface AlbumRef {
  id?: string;
  name: string;
}

export interface DurationInfo {
  text?: string;
  seconds?: number;
}

export interface SongDetail {
  id: string;
  title: string;
  artists: ArtistRef[];
  album?: AlbumRef;
  duration?: DurationInfo;
  thumbnails: ThumbnailItem[];
  views?: string;
  isExplicit?: boolean;
}

export interface AlbumDetail {
  id: string;
  title: string;
  artists: ArtistRef[];
  year?: string;
  description?: string;
  thumbnails: ThumbnailItem[];
  trackCount?: number;
  duration?: string;
  tracks: SongDetail[];
}

export interface ArtistDetail {
  id: string;
  name: string;
  description?: string;
  subscribers?: string;
  thumbnails: ThumbnailItem[];
  topSongs?: SongDetail[];
  albums?: any[];
  singles?: any[];
  relatedArtists?: any[];
}

export interface PlaylistDetail {
  id: string;
  title: string;
  description?: string;
  author?: ArtistRef | string;
  itemCount?: number | string;
  thumbnails: ThumbnailItem[];
  tracks: SongDetail[];
}

export interface LyricsResponse {
  lyrics?: string;
  footer?: string;
  source?: string;
  syncType?: "LINE_SYNCED" | "UNSYNCED";
  lines?: Array<{
    text: string;
    startTimeMs?: number;
  }>;
}

// Elysia Validation Schemas
export const SearchQuerySchema = t.Object({
  q: t.String({ description: "Search query text", minLength: 1 }),
  type: t.Optional(
    t.Union(
      [
        t.Literal("all"),
        t.Literal("song"),
        t.Literal("video"),
        t.Literal("album"),
        t.Literal("artist"),
        t.Literal("playlist"),
      ],
      { description: "Filter search by item type" }
    )
  ),
  limit: t.Optional(t.Numeric({ description: "Maximum number of results", default: 20 })),
});

export const SuggestionQuerySchema = t.Object({
  q: t.String({ description: "Search query prefix for suggestions", minLength: 1 }),
});

export const IdParamSchema = t.Object({
  id: t.String({ description: "YouTube Video / Browse ID", minLength: 1 }),
});

export const ChartQuerySchema = t.Object({
  country: t.Optional(
    t.String({ description: "Country code (e.g. 'US', 'ID', 'GB')", default: "US" })
  ),
});
