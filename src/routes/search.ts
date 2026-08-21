import { Elysia } from "elysia";
import { YTMusicService } from "../lib/ytmusic";
import { SearchQuerySchema, SuggestionQuerySchema } from "../types";

export const searchRoutes = new Elysia({ prefix: "/search" })
  .get(
    "/",
    async ({ query }) => {
      const data = await YTMusicService.search(
        query.q,
        query.type,
        query.limit ? Number(query.limit) : 20
      );
      return {
        success: true,
        data,
      };
    },
    {
      query: SearchQuerySchema,
      detail: {
        tags: ["Search"],
        summary: "Search YouTube Music",
        description: "Search for songs, videos, albums, artists, or playlists on YouTube Music.",
      },
    }
  )
  .get(
    "/suggestions",
    async ({ query }) => {
      const suggestions = await YTMusicService.getSuggestions(query.q);
      return {
        success: true,
        data: suggestions,
      };
    },
    {
      query: SuggestionQuerySchema,
      detail: {
        tags: ["Search"],
        summary: "Get Search Autocomplete Suggestions",
        description: "Get search query suggestions based on a query prefix.",
      },
    }
  );
