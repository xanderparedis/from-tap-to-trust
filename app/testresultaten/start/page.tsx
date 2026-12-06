import { TestFlow } from "./test-flow";
import { Suspense } from "react";
import { TestAccess } from "../../_components/test-access";
export const metadata = { title: "Chlorine test", robots: { index: false, follow: false } };
export default async function GuidedTest() {
  return <Suspense fallback={<p role="status">Checking your account…</p>}><TestAccess returnTo="/testresultaten/start"><TestFlow /></TestAccess></Suspense>;
}
