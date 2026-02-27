import { getApps, getAppCategories } from "@/lib/data";
import AppsGallery from "./AppsGallery";

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function AllAppsPage() {
  const apps = await getApps();
  const categories = await getAppCategories();

  return <AppsGallery apps={apps} categories={categories} />;
}
