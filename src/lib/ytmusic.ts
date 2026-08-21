import { Innertube, UniversalCache } from "youtubei.js";
import type {
  AlbumDetail,
  ArtistDetail,
  ArtistRef,
  LyricsResponse,
  PlaylistDetail,
  SongDetail,
  ThumbnailItem,
} from "../types";

let innertubeInstance: Innertube | null = null;

export async function getYTClient(): Promise<Innertube> {
  if (!innertubeInstance) {
    innertubeInstance = await Innertube.create({
      cache: new UniversalCache(false),
      generate_session_locally: true,
    });
  }
  return innertubeInstance;
}

function cleanThumbnails(thumbnails?: any[]): ThumbnailItem[] {
  if (!Array.isArray(thumbnails)) return [];
  return thumbnails.map((t) => ({
    url: t.url,
    width: t.width,
    height: t.height,
  }));
}

function cleanArtists(artists?: any[]): ArtistRef[] {
  if (!Array.isArray(artists)) return [];
  return artists
    .map((a) => ({
      id: a.channel_id || a.id || undefined,
      name: typeof a === "string" ? a : a.name || a.text || "",
    }))
    .filter((a) => a.name.length > 0);
}

export class YTMusicService {
  /**
   * Search YouTube Music
   */
  static async search(query: string, type?: string, limit: number = 20) {
    const yt = await getYTClient();

    let searchType: "song" | "video" | "album" | "artist" | "playlist" | undefined;
    if (type && type !== "all") {
      searchType = type as any;
    }

    const results = await yt.music.search(query, searchType ? { type: searchType } : undefined);

    const formatted: {
      songs: any[];
      videos: any[];
      albums: any[];
      artists: any[];
      playlists: any[];
      didYouMean?: string;
    } = {
      songs: [],
      videos: [],
      albums: [],
      artists: [],
      playlists: [],
    };

    if (results.did_you_mean) {
      formatted.didYouMean = results.did_you_mean.text;
    }

    // Process songs
    if (results.songs?.contents) {
      formatted.songs = results.songs.contents.slice(0, limit).map((s: any) => ({
        id: s.id,
        title: s.title,
        artists: cleanArtists(s.artists),
        album: s.album ? { id: s.album.id, name: s.album.name } : undefined,
        duration: s.duration ? { text: s.duration.text, seconds: s.duration.seconds } : undefined,
        thumbnails: cleanThumbnails(s.thumbnails),
      }));
    }

    // Process videos
    if (results.videos?.contents) {
      formatted.videos = results.videos.contents.slice(0, limit).map((v: any) => ({
        id: v.id,
        title: v.title,
        artists: cleanArtists(
          v.artists || (v.author ? [{ name: v.author.name, id: v.author.id }] : [])
        ),
        views: v.views?.text,
        duration: v.duration ? { text: v.duration.text, seconds: v.duration.seconds } : undefined,
        thumbnails: cleanThumbnails(v.thumbnails),
      }));
    }

    // Process albums
    if (results.albums?.contents) {
      formatted.albums = results.albums.contents.slice(0, limit).map((a: any) => ({
        id: a.id,
        title: a.title,
        artists: cleanArtists(
          a.artists || (a.author ? [{ name: a.author.name, id: a.author.id }] : [])
        ),
        year: a.year,
        type: a.type,
        thumbnails: cleanThumbnails(a.thumbnails),
      }));
    }

    // Process artists
    if (results.artists?.contents) {
      formatted.artists = results.artists.contents.slice(0, limit).map((ar: any) => ({
        id: ar.id,
        name: ar.name,
        subscribers: ar.subscribers?.text,
        thumbnails: cleanThumbnails(ar.thumbnails),
      }));
    }

    // Process playlists
    if (results.playlists?.contents) {
      formatted.playlists = results.playlists.contents.slice(0, limit).map((p: any) => ({
        id: p.id,
        title: p.title,
        author: p.author ? (typeof p.author === "string" ? p.author : p.author.name) : undefined,
        itemCount: p.item_count,
        thumbnails: cleanThumbnails(p.thumbnails),
      }));
    }

    // If a specific type was requested, return that list directly
    if (searchType) {
      const key = `${searchType}s` as keyof typeof formatted;
      return (formatted[key] as any[]) || [];
    }

    return formatted;
  }

  /**
   * Search suggestions (Autocomplete)
   */
  static async getSuggestions(query: string): Promise<string[]> {
    const yt = await getYTClient();
    const suggestions = await yt.music.getSearchSuggestions(query);
    const results: string[] = [];

    for (const section of suggestions) {
      if (section.contents) {
        for (const item of section.contents) {
          if (item && (item as any).runs) {
            results.push((item as any).runs.map((r: any) => r.text).join(""));
          } else if (item && (item as any).title) {
            results.push((item as any).title.toString());
          }
        }
      }
    }

    return Array.from(new Set(results));
  }

  /**
   * Get Song details & info
   */
  static async getSong(videoId: string): Promise<SongDetail> {
    const yt = await getYTClient();
    const info = await yt.music.getInfo(videoId);
    const basic = info.basic_info;

    return {
      id: videoId,
      title: basic.title || "",
      artists: basic.author ? [{ id: basic.channel_id, name: basic.author }] : [],
      duration: {
        seconds: basic.duration,
        text: basic.duration
          ? `${Math.floor(basic.duration / 60)}:${String(basic.duration % 60).padStart(2, "0")}`
          : undefined,
      },
      thumbnails: cleanThumbnails(basic.thumbnail),
      views: basic.view_count ? String(basic.view_count) : undefined,
    };
  }

  /**
   * Get Song Lyrics
   */
  static async getLyrics(videoId: string): Promise<LyricsResponse> {
    const yt = await getYTClient();
    try {
      const lyricsShelf: any = await yt.music.getLyrics(videoId);
      if (!lyricsShelf) {
        return { lyrics: "No lyrics available for this song." };
      }

      const text = lyricsShelf.description?.toString() || "";
      const footer = lyricsShelf.footer?.toString() || "";

      return {
        lyrics: text,
        footer: footer,
        source: footer.replace(/^Source:\s*/i, "").trim() || "Musixmatch / YouTube Music",
      };
    } catch (_e: any) {
      return { lyrics: "Lyrics not found or unavailable." };
    }
  }

  /**
   * Get Related / Up Next Songs
   */
  static async getRelated(videoId: string) {
    const yt = await getYTClient();
    try {
      const related: any = await yt.music.getRelated(videoId);
      if (!related?.contents) return [];

      const tracks: any[] = [];
      for (const section of related.contents) {
        if (section.contents) {
          for (const item of section.contents) {
            if (item.id || item.video_id) {
              tracks.push({
                id: item.id || item.video_id,
                title: item.title?.toString() || "",
                artists: cleanArtists(
                  item.artists ||
                    (item.author ? [{ name: item.author.name, id: item.author.id }] : [])
                ),
                album: item.album
                  ? {
                      id: item.album.id,
                      name: item.album.name?.toString() || item.album.title?.toString(),
                    }
                  : undefined,
                duration: item.duration
                  ? { text: item.duration.text, seconds: item.duration.seconds }
                  : undefined,
                thumbnails: cleanThumbnails(item.thumbnails || item.thumbnail),
              });
            }
          }
        }
      }
      return tracks;
    } catch (_e: any) {
      return [];
    }
  }

  /**
   * Get Album details
   */
  static async getAlbum(albumId: string): Promise<AlbumDetail> {
    const yt = await getYTClient();
    const album: any = await yt.music.getAlbum(albumId);
    const header = album.header;

    const tracks = (album.contents || []).map((t: any, index: number) => ({
      id: t.id || t.video_id,
      index: index + 1,
      title: t.title?.toString() || "",
      artists: cleanArtists(
        t.artists || (t.author ? [{ name: t.author.name, id: t.author.id }] : [])
      ),
      duration: t.duration ? { text: t.duration.text, seconds: t.duration.seconds } : undefined,
      thumbnails: cleanThumbnails(t.thumbnails || header?.thumbnails),
    }));

    return {
      id: albumId,
      title: header?.title?.toString() || "",
      artists: cleanArtists(
        header?.artists ||
          (header?.author ? [{ name: header.author.name, id: header.author.id }] : [])
      ),
      year: header?.year?.toString() || header?.release_date?.toString(),
      description: header?.description?.toString(),
      thumbnails: cleanThumbnails(header?.thumbnails),
      trackCount: tracks.length,
      tracks,
    };
  }

  /**
   * Get Artist details
   */
  static async getArtist(artistId: string): Promise<ArtistDetail> {
    const yt = await getYTClient();
    const artist: any = await yt.music.getArtist(artistId);
    const header = artist.header;

    let topSongs: any[] = [];
    let albums: any[] = [];
    let singles: any[] = [];

    if (artist.sections) {
      for (const section of artist.sections) {
        const title =
          section.header?.title?.toString()?.toLowerCase() ||
          section.title?.toString()?.toLowerCase() ||
          "";
        const items = section.contents || [];

        if (title.includes("song") || title.includes("top")) {
          topSongs = items.map((s: any) => ({
            id: s.id || s.video_id,
            title: s.title?.toString() || "",
            album: s.album ? { id: s.album.id, name: s.album.name?.toString() } : undefined,
            duration: s.duration
              ? { text: s.duration.text, seconds: s.duration.seconds }
              : undefined,
            thumbnails: cleanThumbnails(s.thumbnails),
          }));
        } else if (title.includes("album")) {
          albums = items.map((a: any) => ({
            id: a.id || a.browse_id,
            title: a.title?.toString() || "",
            year: a.year?.toString(),
            thumbnails: cleanThumbnails(a.thumbnails),
          }));
        } else if (title.includes("single")) {
          singles = items.map((s: any) => ({
            id: s.id || s.browse_id,
            title: s.title?.toString() || "",
            year: s.year?.toString(),
            thumbnails: cleanThumbnails(s.thumbnails),
          }));
        }
      }
    }

    return {
      id: artistId,
      name: header?.title?.toString() || "",
      description: header?.description?.toString(),
      subscribers: header?.subscribers?.toString(),
      thumbnails: cleanThumbnails(header?.thumbnails),
      topSongs,
      albums,
      singles,
    };
  }

  /**
   * Get Playlist details
   */
  static async getPlaylist(playlistId: string): Promise<PlaylistDetail> {
    const yt = await getYTClient();
    const playlist: any = await yt.music.getPlaylist(playlistId);
    const header = playlist.header;

    const tracks = (playlist.contents || []).map((t: any, index: number) => ({
      id: t.id || t.video_id,
      index: index + 1,
      title: t.title?.toString() || "",
      artists: cleanArtists(
        t.artists || (t.author ? [{ name: t.author.name, id: t.author.id }] : [])
      ),
      album: t.album ? { id: t.album.id, name: t.album.name?.toString() } : undefined,
      duration: t.duration ? { text: t.duration.text, seconds: t.duration.seconds } : undefined,
      thumbnails: cleanThumbnails(t.thumbnails),
    }));

    return {
      id: playlistId,
      title: header?.title?.toString() || "",
      description: header?.description?.toString(),
      author: header?.author
        ? typeof header.author === "string"
          ? header.author
          : header.author.name
        : undefined,
      itemCount: tracks.length,
      thumbnails: cleanThumbnails(header?.thumbnails),
      tracks,
    };
  }

  /**
   * Get Explore overview
   */
  static async getExplore() {
    const yt = await getYTClient();
    const explore: any = await yt.music.getExplore();

    const sections = (explore.sections || []).map((s: any) => ({
      title: s.header?.title?.toString() || s.title?.toString() || "Section",
      contents: (s.contents || []).map((item: any) => ({
        id: item.id || item.video_id || item.browse_id,
        title: item.title?.toString() || "",
        subtitle: item.subtitle?.toString() || item.author?.name || item.artists?.[0]?.name,
        thumbnails: cleanThumbnails(item.thumbnails || item.thumbnail),
      })),
    }));

    return {
      topButtons: (explore.top_buttons || []).map((b: any) => ({
        title: b.title?.toString(),
        endpoint: b.endpoint?.payload,
      })),
      sections,
    };
  }

  /**
   * Get Charts (Top songs, music videos, artists)
   */
  static async getCharts(_country: string = "US") {
    const yt = await getYTClient();
    // InnerTube client explore / charts
    const explore: any = await yt.music.getExplore();
    const chartsSection = explore.sections?.find(
      (s: any) =>
        s.header?.title?.toString()?.toLowerCase().includes("chart") ||
        s.title?.toString()?.toLowerCase().includes("chart")
    );

    if (chartsSection) {
      return (chartsSection.contents || []).map((item: any) => ({
        id: item.id || item.video_id,
        title: item.title?.toString(),
        artists: cleanArtists(
          item.artists || (item.author ? [{ name: item.author.name, id: item.author.id }] : [])
        ),
        thumbnails: cleanThumbnails(item.thumbnails),
      }));
    }

    return (explore.sections || []).slice(0, 3).map((s: any) => ({
      title: s.header?.title?.toString() || "Charts",
      items: (s.contents || []).slice(0, 10).map((item: any) => ({
        id: item.id || item.video_id,
        title: item.title?.toString(),
        artists: cleanArtists(
          item.artists || (item.author ? [{ name: item.author.name, id: item.author.id }] : [])
        ),
        thumbnails: cleanThumbnails(item.thumbnails),
      })),
    }));
  }

  /**
   * Get Moods & Genres
   */
  static async getMoods() {
    const yt = await getYTClient();
    const explore: any = await yt.music.getExplore();
    const moodsSection = explore.sections?.find(
      (s: any) =>
        s.header?.title?.toString()?.toLowerCase().includes("mood") ||
        s.header?.title?.toString()?.toLowerCase().includes("genre")
    );

    if (moodsSection) {
      return (moodsSection.contents || []).map((m: any) => ({
        title: m.title?.toString(),
        color: m.color,
        endpoint: m.endpoint?.payload,
        thumbnails: cleanThumbnails(m.thumbnails),
      }));
    }

    return [];
  }

  /**
   * Get Home feed
   */
  static async getHomeFeed() {
    const yt = await getYTClient();
    const home: any = await yt.music.getHomeFeed();

    return (home.sections || []).map((s: any) => ({
      title: s.header?.title?.toString() || s.title?.toString() || "Recommendation",
      contents: (s.contents || []).map((item: any) => ({
        id: item.id || item.video_id || item.browse_id,
        title: item.title?.toString() || "",
        subtitle: item.subtitle?.toString() || item.artists?.[0]?.name || item.author?.name,
        thumbnails: cleanThumbnails(item.thumbnails || item.thumbnail),
      })),
    }));
  }
}
