import Header from "@/components/Header";
import HomeGuide from "@/components/HomeGuide";
import SimulatorForm from "@/components/SimulatorForm";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-zinc-900">
      <Header />
      <div className="flex flex-1 flex-col items-center px-4 py-6 sm:px-8 sm:py-8">
        <main className="flex w-full flex-1 flex-col items-center gap-6">
          <div className="flex w-full max-w-6xl flex-col gap-2">
            <h1 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl">
              正社員とフリーランスの手取り比較シミュレーター
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Webエンジニアが正社員で働く場合とフリーランスで働く場合の手取りを、税金と社会保険料を含めて概算で比較できます。正社員と同じ手取りに必要な報酬も分かります。
            </p>
          </div>
          <SimulatorForm />
          <HomeGuide />
        </main>
      </div>
    </div>
  );
}
