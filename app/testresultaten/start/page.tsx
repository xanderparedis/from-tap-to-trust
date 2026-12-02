import Link from "next/link";
import { Intro } from "../../_components/content";
import { currentUser } from "../../../lib/data/current-user";
import { profileFor } from "../../../lib/data/database";
import { TestFlow } from "./test-flow";
import { personalStorageAvailable } from "../../../lib/data/availability";
export const metadata={title:"Guided chlorine test",robots:{index:false,follow:false}};
export default async function GuidedTest() {
  const storageAvailable=personalStorageAvailable();
  const user=await currentUser();const profile=user&&storageAvailable?profileFor(user.id):null;
  return <><Intro section="Your test kit" title="Let’s test your tap."><p>Two photos, your reference readings and your personal experience.</p></Intro>
    {!storageAvailable?<section className="panel section-space"><h2>Explore the sample test</h2><p>Saving personal tests and photos is not available on this version yet. You can explore a fictional sample result without an account.</p><Link className="button" href="/testresultaten#chloor">Explore the sample</Link></section>:!user?<section className="panel section-space"><h2>Save your test to your account</h2><p>Sign in or create an account before starting. You can explore the sample test without an account.</p><Link className="button" href="/account">Go to Account Centre</Link>{" "}<Link className="text-link" href="/testresultaten#chloor">Try the sample</Link></section>
    :!profile?<section className="panel section-space"><h2>First, tell us about your home</h2><p>Complete your name and address under Profile in Account Centre, then return here.</p><Link className="button" href="/account">Complete my profile</Link></section>:<TestFlow name={profile.name} />}
  </>;
}
