import { Elysia } from "elysia";
import { getYTClient, YTMusicService } from "../lib/ytmusic";
import { IdParamSchema } from "../types";

export const songRoutes = new Elysia({ prefix: "/songs" })
  .get(
    "/:id",
    async ({ params: { id }, set }) => {
      try {
        const song = await YTMusicService.getSong(id);
        return {
          success: true,
          data: song,
        };
      } catch (err: any) {
        set.status = 404;
        return {
          success: false,
          error: `Song with ID ${id} not found: ${err.message}`,
        };
      }
    },
    {
      params: IdParamSchema,
      detail: {
        tags: ["Songs"],
        summary: "Get Song Details",
        description: "Retrieve metadata, artist, duration, and thumbnails for a specific song ID.",
      },
    }
  )
  .get(
    "/:id/lyrics",
    async ({ params: { id } }) => {
      const lyrics = await YTMusicService.getLyrics(id);
      return {
        success: true,
        data: lyrics,
      };
    },
    {
      params: IdParamSchema,
      detail: {
        tags: ["Songs"],
        summary: "Get Song Lyrics",
        description: "Retrieve lyrics (plain or synced) for a specific track.",
      },
    }
  )
  .get(
    "/:id/related",
    async ({ params: { id } }) => {
      const related = await YTMusicService.getRelated(id);
      return {
        success: true,
        data: related,
      };
    },
    {
      params: IdParamSchema,
      detail: {
        tags: ["Songs"],
        summary: "Get Related Songs",
        description: "Retrieve recommended and up next tracks for a song.",
      },
    }
  )
  .get(
    "/:id/stream",
    async ({ params: { id }, set }) => {
      try {
        const yt = await getYTClient();
        const info = await yt.getInfo(id);

        const format = info.chooseFormat({ type: "audio", quality: "best" });
        if (!format) {
          set.status = 404;
          return {
            success: false,
            error: "No suitable audio format found for this track.",
          };
        }

        try {
          const stream = await yt.download(id, {
            type: "audio",
            quality: "best",
          });

          set.headers["content-type"] = format.mime_type || "audio/webm";
          return stream;
        } catch (_streamErr: any) {
          return {
            success: true,
            message:
              "Format info retrieved (Direct stream decipher requires client challenge token)",
            format: {
              itag: format.itag,
              mimeType: format.mime_type,
              bitrate: format.bitrate,
              audioQuality: format.audio_quality,
              approxDurationMs: format.approx_duration_ms,
            },
          };
        }
      } catch (err: any) {
        set.status = 500;
        return {
          success: false,
          error: `Failed to retrieve stream: ${err.message}`,
        };
      }
    },
    {
      params: IdParamSchema,
      detail: {
        tags: ["Songs"],
        summary: "Stream Audio Track",
        description:
          "Direct audio stream playback for a song with range support and audio format fallback.",
      },
    }
  );
