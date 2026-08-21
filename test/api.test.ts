import { describe, expect, it } from "bun:test";
import app from "../src/index";

describe("YouTube Music API Endpoints", () => {
  describe("Root & Documentation", () => {
    it("should return server status on GET /", async () => {
      const res = await app.handle(new Request("http://localhost:3000/"));
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.status).toBe("online");
      expect(json.framework).toBe("Elysia.js");
      expect(json.runtime).toBe("Bun");
    });

    it("should serve Swagger UI on GET /swagger", async () => {
      const res = await app.handle(new Request("http://localhost:3000/swagger"));
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html.toLowerCase()).toContain("<!doctype html>");
    });

    it("should return 404 for unknown route", async () => {
      const res = await app.handle(new Request("http://localhost:3000/api/nonexistent-route"));
      expect(res.status).toBe(404);
      const json = (await res.json()) as any;
      expect(json.success).toBe(false);
    });
  });

  describe("Search Endpoints", () => {
    it("should return 400 validation error when query parameter 'q' is missing", async () => {
      const res = await app.handle(new Request("http://localhost:3000/api/search"));
      expect(res.status).toBe(400);
      const json = (await res.json()) as any;
      expect(json.success).toBe(false);
      expect(json.error).toBe("Validation error");
    });

    it("should search for songs with query and type filter", async () => {
      const res = await app.handle(
        new Request("http://localhost:3000/api/search?q=Coldplay+Yellow&type=song&limit=5")
      );
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);

      const song = json.data[0];
      expect(song).toHaveProperty("id");
      expect(song).toHaveProperty("title");
      expect(song).toHaveProperty("artists");
      expect(song).toHaveProperty("thumbnails");
    });

    it("should return search suggestions autocomplete", async () => {
      const res = await app.handle(
        new Request("http://localhost:3000/api/search/suggestions?q=Coldplay")
      );
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
      expect(json.data.length).toBeGreaterThan(0);
      expect(typeof json.data[0]).toBe("string");
    });
  });

  describe("Song Endpoints", () => {
    const videoId = "pIWaVJPl0-c"; // Alan Walker - Faded

    it("should get song details by video ID", async () => {
      const res = await app.handle(new Request(`http://localhost:3000/api/songs/${videoId}`));
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(json.data.id).toBe(videoId);
      expect(json.data.title).toBeDefined();
      expect(Array.isArray(json.data.artists)).toBe(true);
      expect(json.data.duration).toBeDefined();
    });

    it("should get song lyrics", async () => {
      const res = await app.handle(
        new Request(`http://localhost:3000/api/songs/${videoId}/lyrics`)
      );
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(json.data).toHaveProperty("lyrics");
      expect(typeof json.data.lyrics).toBe("string");
    });

    it("should get related / up next tracks", async () => {
      const res = await app.handle(
        new Request(`http://localhost:3000/api/songs/${videoId}/related`)
      );
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
    });
  });

  describe("Album Endpoints", () => {
    const albumId = "MPREb_cyexNCF0bf7";

    it("should get album details and tracklist", async () => {
      const res = await app.handle(new Request(`http://localhost:3000/api/albums/${albumId}`));
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(json.data.id).toBe(albumId);
      expect(json.data.title).toBeDefined();
      expect(Array.isArray(json.data.tracks)).toBe(true);
      expect(json.data.tracks.length).toBeGreaterThan(0);
    });
  });

  describe("Artist Endpoints", () => {
    const artistId = "UCaXJEi-wOOVe2eZZHzyz4mQ"; // Alan Walker

    it("should get artist details and top songs", async () => {
      const res = await app.handle(new Request(`http://localhost:3000/api/artists/${artistId}`));
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(json.data.id).toBe(artistId);
      expect(json.data.name).toBeDefined();
    });
  });

  describe("Explore & Home Endpoints", () => {
    it("should get explore highlights", async () => {
      const res = await app.handle(new Request("http://localhost:3000/api/explore"));
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(json.data).toHaveProperty("sections");
    });

    it("should get trending charts", async () => {
      const res = await app.handle(
        new Request("http://localhost:3000/api/explore/charts?country=US")
      );
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(json.data).toBeDefined();
    });

    it("should get home recommendations", async () => {
      const res = await app.handle(new Request("http://localhost:3000/api/home"));
      expect(res.status).toBe(200);
      const json = (await res.json()) as any;
      expect(json.success).toBe(true);
      expect(Array.isArray(json.data)).toBe(true);
    });
  });
});
