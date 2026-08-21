import { Elysia } from "elysia";
import { YTMusicService } from "../lib/ytmusic";
import { IdParamSchema } from "../types";

export const artistRoutes = new Elysia({ prefix: "/artists" }).get(
  "/:id",
  async ({ params: { id }, set }) => {
    try {
      const artist = await YTMusicService.getArtist(id);
      return {
        success: true,
        data: artist,
      };
    } catch (err: any) {
      set.status = 404;
      return {
        success: false,
        error: `Artist with ID ${id} not found: ${err.message}`,
      };
    }
  },
  {
    params: IdParamSchema,
    detail: {
      tags: ["Artists"],
      summary: "Get Artist Details",
      description: "Retrieve artist profile, top tracks, albums, and singles.",
    },
  }
);
