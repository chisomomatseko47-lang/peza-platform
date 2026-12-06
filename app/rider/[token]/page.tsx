import type { Metadata } from "next";
import RiderClient from "./RiderClient";

export const metadata: Metadata = {
  title: "Peza Rider",
  robots: { index: false, follow: false },
};

export default async function RiderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <RiderClient token={token} />;
}
