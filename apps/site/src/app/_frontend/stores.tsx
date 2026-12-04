import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

interface GetPublicStoresResponse {
  data: {
    address: string;
    code: string;
    name: string;
    phone_number: string;
  }[];
}

// Stores change a few times a year. Reusing the list keeps a busy Stores page
// under the POS's 60-a-minute limit, which counts all site visitors as one caller.
const STORES_KEPT_FOR_MS = 5 * 60 * 1000;
let kept: { at: number; stores: GetPublicStoresResponse["data"] } | undefined;

const getStores = createServerFn({ method: "GET" }).handler(async () => {
  if (kept && Date.now() - kept.at < STORES_KEPT_FOR_MS) {
    return kept.stores;
  }
  const response = await fetch(`${process.env.POS_API_URL}/api/public/stores`);
  if (!response.ok) {
    throw new Error(`POS answered ${response.status} for Stores`);
  }
  const body = (await response.json()) as GetPublicStoresResponse;
  kept = { at: Date.now(), stores: body.data };
  return body.data;
});

const StoresPage = () => {
  const stores = Route.useLoaderData();
  return (
    <main>
      <h1>Stores</h1>
      <ul>
        {stores.map((store) => (
          <li key={store.code}>
            <strong>{store.name}</strong> — {store.address} —{" "}
            {store.phone_number}
          </li>
        ))}
      </ul>
    </main>
  );
};

export const Route = createFileRoute("/_frontend/stores")({
  component: StoresPage,
  head: () => ({ meta: [{ title: "Stores · Fresclean" }] }),
  loader: () => getStores(),
});
