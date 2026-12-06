import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Intro } from "../_components/content";
import { MediaPlaceholder } from "../_components/media-placeholder";
import { TestAccess } from "../_components/test-access";
import { LeadCheck } from "./lead-check";
import { TestRoutes } from "./test-routes";
import { DataNotice } from "../_components/data-notice";
import { NextSteps } from "../_components/next-steps";

export const metadata: Metadata = { title: "My tests and results" };

export default function TestsPage() {
  return (
    <>
      <Intro section={"Your personal space"} title={"My tests and results"}>
        <p>{"Choose your test. See what you can do, step by step."}</p>
      </Intro>
      <aside className="panel account-invitation" aria-label={"Your personal account"}>
        <div><h2>{"Your water, your self-test"}</h2><p>{"Sign in to start your chlorine test or lead self-check. First assess untreated water, then follow the kit instructions."}</p></div>
        <Link className="button" href="/account">{"Go to Account Centre "}<span aria-hidden="true">↗</span></Link>
      </aside>
      <DataNotice kind="test" />
      <TestRoutes
        chlorine={(
          <section className="test-section section-space" id="chloor" aria-labelledby="chlorine-title">
            <div className="section-heading">
              <div>
                <h2 id="chlorine-title">{"Chlorine"}</h2>
                <p>{"Compare the measurement with what you smell, taste or find bothersome."}</p>
              </div>
            </div>
            <div className="feature-grid test-grid">
              <div><section className="panel"><h3>Get to know your tap water</h3><p>Start with taste, smell and your drinking habits. Then prepare the kit and take both photos within five minutes of sampling.</p><Link className="button" href="/testresultaten/start">Start my chlorine test</Link></section></div>
              <div className="panel test-guide">
                <MediaPlaceholder label={"Cuvette with DPD and a colour chart"} />
                <details className="test-details">
                  <summary>{"How does the chlorine test work?"}</summary>
                  <ol className="test-steps">
                    <li>{"Assess a fresh glass of untreated water: taste, smell and your drinking habits."}</li>
                    <li>{"Measure free chlorine with DPD1 and total chlorine with DPD3, following the test kit instructions."}</li>
                    <li>{"Take both photos within five minutes of collecting the sample. Combined chlorine is total minus free chlorine."}</li>
                  </ol>
                </details>
                <details className="test-details" id="chloor-tips" name="chlorine-guide">
                  <summary>{"Grandma’s tricks · taste comparison"}</summary>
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
                <MediaPlaceholder label={"Water meter with a visible pipe and connection"} />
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
      <NextSteps from="tests" />
    </>
  );
}
