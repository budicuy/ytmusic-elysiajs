import { Elysia } from "elysia";
import { YTMusicService } from "../lib/ytmusic";
import { IdParamSchema } from "../types";

export const playlistRoutes = new Elysia({ prefix: "/playlists" }).get(
  "/:id",
  async ({ params: { id }, set }) => {
    try {
      const playlist = await YTMusicService.getPlaylist(id);
      return {
        success: true,
        data: playlist,
      };
    } catch (err: any) {
      set.status = 404;
      return {
        success: false,
        error: `Playlist with ID ${id} not found: ${err.message}`,
      };
    }
  },
  {
    params: IdParamSchema,
    detail: {
      tags: ["Playlists"],
      summary: "Get Playlist Details",
      description: "Retrieve playlist metadata, author, and full track list.",
    },
  }
);
