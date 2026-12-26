export type ArticleSource = {
  title: string;
  url: string;
};

export type ArticleMeta = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  /** 本文・出典を最後に見直した日 */
  updatedAt: string;
  /** 記事の根拠となる公的機関のページ。記事の末尾に表示する */
  sources: ArticleSource[];
};

const NTA = "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku";

const SOURCES = {
  incomeTaxRate: { title: "国税庁 No.2260 所得税の税率", url: `${NTA}/2260.htm` },
  salaryDeduction: { title: "国税庁 No.1410 給与所得控除", url: `${NTA}/1410.htm` },
  basicDeduction: { title: "国税庁 No.1199 基礎控除", url: `${NTA}/1199.htm` },
  blueReturn: { title: "国税庁 No.2070 青色申告制度", url: `${NTA}/2070.htm` },
  blueReturnDeduction: { title: "国税庁 No.2072 青色申告特別控除", url: `${NTA}/2072.htm` },
  residentTax: {
    title: "総務省 地方税制度 個人住民税",
    url: "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/150790_06.html",
  },
  nationalHealthInsurance: {
    title: "厚生労働省 国民健康保険の保険料・保険税について",
    url: "https://www.mhlw.go.jp/stf/newpage_21517.html",
  },
  employeeHealthInsurance: {
    title: "協会けんぽ 令和8年度の都道府県毎の保険料率",
    url: "https://www.kyoukaikenpo.or.jp/about/business/insurance_rate/rate_prefectures/r08/index.html",
  },
  nationalPension: {
    title: "日本年金機構 国民年金保険料",
    url: "https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryo.html",
  },
  employeePension: {
    title: "日本年金機構 厚生年金保険の保険料",
    url: "https://www.nenkin.go.jp/service/kounen/hokenryo/hoshu/20150515-01.html",
  },
  pensionBenefit: {
    title: "日本年金機構 報酬比例部分",
    url: "https://www.nenkin.go.jp/service/yougo/hagyo/hoshuhirei.html",
  },
  lifeTable: {
    title: "厚生労働省 令和7年簡易生命表 主な年齢の平均余命",
    url: "https://www.mhlw.go.jp/toukei/saikin/hw/life/life25/dl/life25-02.pdf",
  },
  consumptionTaxReform: {
    title: "国税庁 令和8年度税制改正特集（2割特例・3割特例）",
    url: "https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice-review/index.htm",
  },
  paidLeave: {
    title: "厚生労働省 年次有給休暇とはどのような制度ですか",
    url: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/kijyunhou_6_00001.html",
  },
} satisfies Record<string, ArticleSource>;

const CASE_STUDY_SOURCES = [
  SOURCES.incomeTaxRate,
  SOURCES.salaryDeduction,
  SOURCES.basicDeduction,
  SOURCES.blueReturnDeduction,
  SOURCES.residentTax,
  SOURCES.employeeHealthInsurance,
  SOURCES.nationalHealthInsurance,
  SOURCES.nationalPension,
];

export const ARTICLES: ArticleMeta[] = [
  {
    slug: "break-even-freelance-income",
    title: "フリーランスは年収の何倍稼げば正社員と同じ手取りになる？",
    description:
      "「正社員の1.5倍必要」は本当かを、年収300万〜1,500万円で試算しました。手取りを揃えるだけなら約1.15倍、有給休暇と将来の厚生年金まで含めると約1.5倍が目安です。",
    publishedAt: "2026-12-27",
    updatedAt: "2026-12-27",
    sources: [
      ...CASE_STUDY_SOURCES,
      SOURCES.employeePension,
      SOURCES.pensionBenefit,
      SOURCES.lifeTable,
      SOURCES.consumptionTaxReform,
      SOURCES.paidLeave,
    ],
  },
  {
    slug: "blue-return-vs-white-return",
    title: "青色申告と白色申告、フリーランスエンジニアはどちらを選ぶべきか",
    description:
      "65万円の特別控除がある青色申告と、手続きが簡単な白色申告の違いを解説。手取りへの影響をシミュレーションで確認する方法も紹介します。",
    publishedAt: "2026-07-19",
    updatedAt: "2026-12-27",
    sources: [SOURCES.blueReturn, SOURCES.blueReturnDeduction],
  },
  {
    slug: "freelance-national-health-insurance",
    title: "フリーランスの国民健康保険料はいくら？計算の仕組みと軽減措置",
    description:
      "正社員の健康保険と違い全額自己負担になる国民健康保険料。所得割・均等割の計算方法と、低所得世帯向けの軽減措置について解説します。",
    publishedAt: "2026-07-19",
    updatedAt: "2026-12-27",
    sources: [SOURCES.nationalHealthInsurance, SOURCES.employeeHealthInsurance],
  },
  {
    slug: "resident-tax-freelance-first-year",
    title: "住民税はいつ・いくら払う？フリーランス1年目に手取りが減る理由",
    description:
      "住民税は前年の所得をもとに翌年課税される「後払い」の仕組みです。独立1年目に思ったより手取りが減ると感じやすい理由と、納税のタイミングを解説します。",
    publishedAt: "2026-07-19",
    updatedAt: "2026-12-27",
    sources: [SOURCES.residentTax],
  },
  {
    slug: "case-study-annual-income-500",
    title: "年収500万円のWebエンジニアが独立したら手取りはどうなる？",
    description:
      "額面年収500万円を前提に、正社員とフリーランス（青色申告・経費率10%）で手取りがいくら変わるかを実際の計算ロジックでシミュレーションします。",
    publishedAt: "2026-07-19",
    updatedAt: "2026-12-27",
    sources: CASE_STUDY_SOURCES,
  },
  {
    slug: "case-study-annual-income-800",
    title: "年収800万円のWebエンジニアが独立したら手取りはどうなる？",
    description:
      "額面年収800万円を前提に、正社員とフリーランス（青色申告・経費率10%）で手取りがいくら変わるかを実際の計算ロジックでシミュレーションします。",
    publishedAt: "2026-07-19",
    updatedAt: "2026-12-27",
    sources: CASE_STUDY_SOURCES,
  },
];
