import { Elysia } from "elysia";
import { YTMusicService } from "../lib/ytmusic";
import { IdParamSchema } from "../types";

export const albumRoutes = new Elysia({ prefix: "/albums" }).get(
  "/:id",
  async ({ params: { id }, set }) => {
    try {
      const album = await YTMusicService.getAlbum(id);
      return {
        success: true,
        data: album,
      };
    } catch (err: any) {
      set.status = 404;
      return {
        success: false,
        error: `Album with ID ${id} not found: ${err.message}`,
      };
    }
  },
  {
    params: IdParamSchema,
    detail: {
      tags: ["Albums"],
      summary: "Get Album Details",
      description: "Retrieve album metadata, release year, artist, and track list.",
    },
  }
);
