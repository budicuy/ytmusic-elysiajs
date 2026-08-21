import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { Elysia } from "elysia";
import { albumRoutes } from "./routes/albums";
import { artistRoutes } from "./routes/artists";
import { exploreRoutes } from "./routes/explore";
import { homeRoutes } from "./routes/home";
import { playlistRoutes } from "./routes/playlists";
import { searchRoutes } from "./routes/search";
import { songRoutes } from "./routes/songs";

const app = new Elysia({ aot: false })
  .use(cors())
  .use(
    swagger({
      path: "/swagger",
      documentation: {
        info: {
          title: "YouTube Music API (Elysia.js)",
          version: "1.0.0",
          description:
            "High-performance YouTube Music API powered by Elysia.js and Bun runtime. Migrated from Python ytmusicapi.",
        },
        tags: [
          {
            name: "Search",
            description: "Search songs, albums, artists, playlists, and suggestions",
          },
          { name: "Songs", description: "Song metadata, lyrics, recommendations, and streaming" },
          { name: "Albums", description: "Album details and track lists" },
          { name: "Artists", description: "Artist profiles, top songs, and discography" },
          { name: "Playlists", description: "Playlist details and tracks" },
          { name: "Explore", description: "Trending charts, moods, genres, and new releases" },
          { name: "Home", description: "Curated home feed recommendations" },
        ],
      },
    })
  )
  .onError(({ code, error, set }) => {
    if (code !== "NOT_FOUND" && code !== "VALIDATION") {
      console.error(`[Error] ${code}:`, error);
    }
    if (code === "NOT_FOUND") {
      set.status = 404;
      return {
        success: false,
        error: "Route not found",
      };
    }
    if (code === "VALIDATION") {
      set.status = 400;
      return {
        success: false,
        error: "Validation error",
        details: error.all,
      };
    }
    set.status = 500;
    const message = "message" in error ? error.message : "Internal server error";
    return {
      success: false,
      error: message || "Internal server error",
    };
  })
  .get("/", () => ({
    name: "YouTube Music API",
    framework: "Elysia.js",
    runtime: "Bun",
    documentation: "/swagger",
    version: "1.0.0",
    status: "online",
  }))
  .group("/api", (app) =>
    app
      .use(searchRoutes)
      .use(songRoutes)
      .use(albumRoutes)
      .use(artistRoutes)
      .use(playlistRoutes)
      .use(exploreRoutes)
      .use(homeRoutes)
  );

if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  const port = process.env.PORT || 3000;
  app.listen(port);
  console.log(
    `🦊 Elysia YouTube Music API is running at http://${app.server?.hostname || "localhost"}:${app.server?.port || port}`
  );
  console.log(
    `📚 Swagger documentation available at http://${app.server?.hostname || "localhost"}:${app.server?.port || port}/swagger`
  );
}

export default app;
