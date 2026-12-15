import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Intro } from "../_components/content";
import { TestAccess } from "../_components/test-access";
import { LeadCheck } from "./lead-check";
import { TestRoutes } from "./test-routes";
import { DataNotice } from "../_components/data-notice";
import { NextSteps } from "../_components/next-steps";

export const metadata: Metadata = { title: "My tests and results" };

export default function TestsPage() {
  return (
    <>
      <Intro section={"Your personal space"} title={"Choose your self-test."}>
        <p>{"Check chlorine with your kit or look for signs of lead pipes."}</p>
      </Intro>
      <p className="test-account-link">Sign in to start a self-test. <Link className="text-link" href="/account">Open Account Centre ↗</Link></p>
      <TestRoutes
        chlorine={(
          <section className="test-section section-space" id="chloor" aria-labelledby="chlorine-title">
            <div className="section-heading">
              <div>
                <h2 id="chlorine-title">{"Chlorine"}</h2>
                <p>{"Follow the seven steps on your packaging to take two photos."}</p>
              </div>
            </div>
            <div className="feature-grid test-grid">
              <div><section className="panel"><h3>Get to know your tap water</h3><p>Describe your water’s taste and smell before preparing the kit. Both photos must be taken within five minutes of sampling.</p><Link className="button" href="/testresultaten/start">Start my chlorine test</Link></section></div>
              <div className="panel test-guide">
                <Image className="test-kit-preview" src="/brand/testkit-render.webp" alt="Studio render of the Trust your tap test-kit packaging" width={620} height={1200} sizes="(max-width:700px) 90vw, 45vw" />
                <details className="test-details">
                  <summary>{"How does the chlorine test work?"}</summary>
                  <ol className="test-steps">
                    <li>{"Assess a fresh glass of untreated water: taste, smell and your drinking habits."}</li>
                    <li>{"Take a photo after DPD1 (free chlorine), then after DPD3 (total chlorine)."}</li>
                    <li>{"Take both photos within five minutes of collecting the sample. Combined chlorine is total minus free chlorine."}</li>
                  </ol>
                </details>
                <details className="test-details" id="chloor-tips" name="chlorine-guide">
                  <summary>{"Grandmother’s tips · taste comparison"}</summary>
                  <p>{"If your tap water is suitable for drinking and you want to compare its taste, try it at room temperature and chilled from a clean jug."}</p>
                </details>
                <details className="test-details" name="chlorine-guide">
                  <summary>{"What if I notice a change?"}</summary>
                  <p>{"If you notice a sudden or persistent change in taste, smell or colour, ask your water company for advice."}</p>
                </details>
              </div>
            </div>
          </section>
        )}
        lead={(
          <section className="test-section section-space" id="lood" aria-labelledby="lead-title">
            <div className="section-heading">
              <div>
                <h2 id="lead-title">{"Lead"}</h2>
                <p>{"Complete the lead self-check in five questions."}</p>
              </div>
            </div>
            <div className="feature-grid test-grid">
              <Suspense fallback={<p role="status">Checking your account…</p>}><TestAccess returnTo="/testresultaten#lood"><LeadCheck /></TestAccess></Suspense>
              <div className="panel test-guide">
                <details className="test-details" name="lead-guide">
                  <summary>{"What should I look for?"}</summary>
                  <p>{"Look at accessible pipes near the water meter. A grey pipe that is not magnetic, with bulges at the joints, may indicate lead. Many pipes are hidden behind walls or under the floor."}</p>
                </details>
                <details className="test-details" name="lead-guide">
                  <summary>{"How does a professional test work?"}</summary>
                  <p>{"Ask your water company who can take the sample. The sampler will agree where and how it will be taken. Discuss what the result means for the tap tested and which next step suits your plumbing."}</p>
                </details>
              </div>
            </div>
          </section>
        )}
      />
      <details className="test-details test-data-details"><summary>Your data and test photos</summary><DataNotice kind="test" /></details>
      <NextSteps from="tests" />
    </>
  );
}
