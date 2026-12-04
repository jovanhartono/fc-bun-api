import { payloadApiHandlers } from "@payloadcms/tanstack-start/routes";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_payload/cms-api/$")({
  server: {
    handlers: payloadApiHandlers({
      getConfig: async () => {
        const { default: config } = await import("@payload-config");
        return config;
      },
    }),
  },
});
