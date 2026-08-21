import { Elysia } from "elysia";
import { YTMusicService } from "../lib/ytmusic";
import { ChartQuerySchema } from "../types";

export const exploreRoutes = new Elysia({ prefix: "/explore" })
  .get(
    "/",
    async () => {
      const explore = await YTMusicService.getExplore();
      return {
        success: true,
        data: explore,
      };
    },
    {
      detail: {
        tags: ["Explore"],
        summary: "Get Explore Highlights",
        description: "Retrieve Explore page highlights, top buttons, and featured sections.",
      },
    }
  )
  .get(
    "/charts",
    async ({ query }) => {
      const charts = await YTMusicService.getCharts(query.country);
      return {
        success: true,
        data: charts,
      };
    },
    {
      query: ChartQuerySchema,
      detail: {
        tags: ["Explore"],
        summary: "Get Trending Charts",
        description: "Retrieve top trending songs, music videos, and artists.",
      },
    }
  )
  .get(
    "/moods",
    async () => {
      const moods = await YTMusicService.getMoods();
      return {
        success: true,
        data: moods,
      };
    },
    {
      detail: {
        tags: ["Explore"],
        summary: "Get Moods & Genres",
        description: "Retrieve moods, genres, and category playlists.",
      },
    }
  );
