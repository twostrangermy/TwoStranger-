import { Landing } from "@/components/landing";

export const metadata = { title: "Sembang rawak dengan orang baharu", description: "Sembang teks tanpa nama dengan orang baharu dari Malaysia, Bangladesh dan seluruh dunia. Untuk 18 tahun ke atas.", alternates: { canonical: "/ms" } };

export default function Page() {
  return <Landing lang="ms" title="Sembang dengan orang yang anda belum kenal" intro="Berbual melalui teks dengan orang baharu dari Malaysia, Bangladesh dan seluruh dunia. Hanya untuk 18 tahun ke atas."
    points={["Boleh mula sebagai tetamu tanpa akaun.", "Pilih negara dan bahasa yang anda suka.", "Sekat atau lapor sesiapa yang tidak sopan.", "Hantar permintaan rakan jika serasi."]} start="Mula bersembang" />;
}
