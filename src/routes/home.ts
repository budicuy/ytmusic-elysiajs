import { Elysia } from "elysia";
import { YTMusicService } from "../lib/ytmusic";

export const homeRoutes = new Elysia({ prefix: "/home" }).get(
  "/",
  async () => {
    const home = await YTMusicService.getHomeFeed();
    return {
      success: true,
      data: home,
    };
  },
  {
    detail: {
      tags: ["Home"],
      summary: "Get Home Recommendations",
      description: "Retrieve curated home feed sections and recommendations.",
    },
  }
);
