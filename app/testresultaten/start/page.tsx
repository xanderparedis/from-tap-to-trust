import { TestFlow } from "./test-flow";
export const metadata = { title: "Chlorine test", robots: { index: false, follow: false } };
export default async function GuidedTest() {
  return <TestFlow />;
}
