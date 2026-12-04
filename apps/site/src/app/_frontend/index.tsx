import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getPayload } from "payload";

const getHome = createServerFn({ method: "GET" }).handler(async () => {
  const { default: config } = await import("@payload-config");
  const payload = await getPayload({ config });
  const home = await payload.findGlobal({ slug: "home", depth: 1 });
  const photo = typeof home.photo === "object" ? home.photo : null;
  return {
    headline: home.headline ?? "",
    photo: photo?.url ? { alt: photo.alt, url: photo.url } : null,
  };
});

const HomePage = () => {
  const { headline, photo } = Route.useLoaderData();
  return (
    <main>
      <h1>{headline || "Fresclean"}</h1>
      {photo && <img alt={photo.alt} src={photo.url} width={480} />}
      <p>
        <a href="/stores">Find a Store</a>
      </p>
    </main>
  );
};

export const Route = createFileRoute("/_frontend/")({
  component: HomePage,
  head: () => ({ meta: [{ title: "Fresclean" }] }),
  loader: () => getHome(),
});
