import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

interface GetPublicStoresResponse {
  data: {
    address: string;
    code: string;
    latitude: string;
    longitude: string;
    name: string;
    phone_number: string;
  }[];
}

const getStores = createServerFn({ method: "GET" }).handler(async () => {
  const response = await fetch(`${process.env.POS_API_URL}/api/public/stores`);
  if (!response.ok) {
    throw new Error(`POS answered ${response.status} for Stores`);
  }
  const body = (await response.json()) as GetPublicStoresResponse;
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
