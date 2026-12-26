import Link from "next/link";
import { ARTICLES } from "@/lib/articles";

const HEADING_CLASS_NAME = "text-base font-bold text-zinc-800 dark:text-zinc-200";
const LINK_CLASS_NAME =
  "text-accent-600 underline hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300";

export default function HomeGuide() {
  return (
    <div className="flex w-full max-w-6xl flex-col gap-8 rounded-2xl border border-black/[.08] bg-white p-6 text-sm leading-relaxed text-zinc-600 dark:border-white/[.145] dark:bg-zinc-950 dark:text-zinc-400 sm:p-8">
      <section className="flex max-w-3xl flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>同じ額面でも手取りが変わる理由</h2>
        <p>
          正社員とフリーランスでは、額面から差し引かれるものが違います。主な違いは次の3つです。
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            社会保険料の負担者が違います。正社員の健康保険と厚生年金は、保険料の半分を会社が払います。フリーランスの国民健康保険と国民年金は、全額が自己負担です。ただし国民年金は定額なので、年収によっては正社員の方が天引き額は多くなります。
          </li>
          <li>
            経費の扱いが違います。正社員の給与所得控除は、実際に支出しなくても税金の計算で差し引かれます。フリーランスの必要経費は、実際に払ったお金なので手取りから減ります。
          </li>
          <li>
            フリーランスには、青色申告特別控除と消費税があります。どちらも選ぶ方式によって手取りが変わります。
          </li>
        </ul>
      </section>

      <section className="flex max-w-3xl flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>試算結果の見方</h2>
        <p>
          まず、手取りの差額と一緒に表示される「正社員と同じ手取りになるフリーランス報酬」を見てください。受けようとしている案件の報酬がこの金額を下回ると、手取りは正社員の場合より少なくなります。
        </p>
        <p>
          この金額を超えていても、条件が同じになるわけではありません。有給休暇、退職金、厚生年金による将来の年金の上乗せは、手取りに含まれていません。「正社員の待遇まで含めて比べる」に会社の条件を入れると、これらも含めた月額報酬を確認できます。案件が途切れる期間がありそうなら、報酬を「月額報酬」で入力し、稼働月数を減らして試算してください。
        </p>
        <p>
          計算には2026年分（令和8年分）の制度を使っています。国民健康保険料は自治体によって差があるため、結果は目安としてお使いください。用語の意味は
          <Link href="/glossary" className={LINK_CLASS_NAME}>
            用語集
          </Link>
          で確認できます。
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className={HEADING_CLASS_NAME}>あわせて読みたい記事</h2>
        <ul className="flex flex-col gap-2">
          {ARTICLES.map((article) => (
            <li key={article.slug}>
              <Link href={`/articles/${article.slug}`} className={LINK_CLASS_NAME}>
                {article.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
