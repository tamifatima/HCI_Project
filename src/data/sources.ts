// Traceable references used by FasalDoc content. See docs/DATA_SOURCES.md.
import type { SourceRef } from '../types';

export const SRC = {
  dawnRust: { title: 'Dawn — “Combating rust in wheat” (2008)', url: 'https://www.dawn.com/news/294875' },
  cimmytRust: { title: 'Dawn — CIMMYT warns growers about wheat yellow rust', url: 'https://www.dawn.com/news/1532759' },
  plantwiseRust: {
    title: 'CABI PlantwisePlus Blog — Yellow rust affecting wheat in Pakistan',
    url: 'https://blog.plantwise.org/2015/06/02/yellow-rust-affecting-wheat-production-in-pakistan-roya-amarilla-afectando-a-la-produccion-de-trigo-en-mexico/',
  },
  dawnBlb: { title: 'Dawn — Bacterial blight of rice (Rehman, Farooq & Ahmad)', url: 'https://www.dawn.com/news/274298' },
  irriBlb: { title: 'IRRI News — Bacterial blight management for Pakistan’s rice (2017)', url: 'https://news.irri.org/2017/04/bacterial-blight-management-is-crucial.html?m=1' },
  pjbRice: { title: 'Pakistan Journal of Botany 51(1) — Bacterial leaf blight of rice investigation (2019)', url: 'https://mail.pakbs.org/pjbot/papers/1548073586.pdf' },
  usdaClcud: { title: 'USDA ARS — Cotton leaf curl disease recovery plan', url: 'https://www.ars.usda.gov/ARSUserFiles/OPMP/CLCuVRecoveryPlan_FINAL_Dec2.17.pdf' },
  frontiersClcud: { title: 'Frontiers in Microbiology (2024) — Cotton leaf curl disease in Pakistan', url: 'https://www.frontiersin.org/articles/10.3389/fmicb.2024.1410568/full' },
  pmcWhitefly: { title: 'PMC — Insecticide resistance in whitefly from Punjab cotton fields', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9761603' },
  sindhSugarcane: { title: 'Agriculture Department, Government of Sindh — Diseases of sugarcane & their control', url: 'https://agri.sindh.gov.pk/diseases-of-sugarcane-their-control' },
  ziaSugarcane: { title: 'Sugarcane Research Institute, AARI Faisalabad — Integrated control strategies for sugarcane disease', url: 'https://www.researchgate.net/profile/Amjad_Zia/publication/235815682_Integrated_control_strategies_for_sugarcane_disease/links/0046351b938e3c109f000000.pdf' },
  sindhSowing: { title: 'Agriculture Department, Government of Sindh — District-wise sowing periods', url: 'https://agri.sindh.gov.pk/showing-period' },
  econSurvey: { title: 'Pakistan Economic Survey 2020–21, Chapter 2: Agriculture (Kharif and Rabi seasons)', url: 'https://www.finance.gov.pk/survey/chapters_21/02-Agriculture.pdf' },
  pmdBulletin: { title: 'Pakistan Meteorological Department — National Agromet Centre monthly bulletins', url: 'https://namc.pmd.gov.pk/assets/monthly-bulletins/5bee56161be18Monthly-Bulletin-Oct-18.pdf' },
  amis: { title: 'Agriculture Marketing Information Service (AMIS) Punjab — PITB', url: 'https://www.pitb.gov.pk/amis' },
  openMeteo: { title: 'Open-Meteo weather forecast API', url: 'https://open-meteo.com/en/docs' },
  unverified: { title: 'FasalDoc general agronomy notes — not yet verified by an expert' },
} satisfies Record<string, SourceRef>;
