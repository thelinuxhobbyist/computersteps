import type { Metadata } from "next";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "For Libraries & Tutors | ComputerSteps",
  description: "A note for librarians, digital-skills tutors and community organisations using ComputerSteps with their learners.",
};

export default function ForLibrariesPage() {
  return (
    <div className="site">
      <SiteHeader />

      <main className="wrap behind" id="content">
        <h1>Using ComputerSteps with your learners?</h1>
        <p>ComputerSteps was inspired by my experience volunteering at a community library, helping people develop their digital skills.</p>
        <p>I saw first-hand how intimidating computers and the internet can be for someone who hasn&apos;t had much opportunity to use them.</p>
        <p>I also noticed that some existing learning resources expected people to navigate registrations, passwords and lengthy written instructions before they could even begin practising.</p>
        <p>I wanted to try something different.</p>

        <h2>A place to practise, not just read about computers</h2>
        <p>ComputerSteps gives beginners somewhere safe to develop their digital skills by actually using a computer.</p>
        <p>Learners can practise everyday mouse skills through interactive activities, including clicking, dragging and double-clicking.</p>
        <p>As their confidence grows, they can explore simulated websites and services, including online shopping, banking, email and mobile services.</p>
        <p>These services are interconnected, allowing learners to experience how everyday online activities relate to one another.</p>
        <p>For example, a purchase in the simulated shopping service can appear as a transaction in the learner&apos;s simulated bank account.</p>
        <p>They can then explore their balance, view statements and practise other everyday banking activities.</p>
        <p>Everything takes place in a safe practice environment. There is no real money involved, and mistakes are welcome.</p>

        <h2>Useful for libraries, tutors and community organisations</h2>
        <p>ComputerSteps can complement existing digital-skills sessions by giving learners somewhere to practise what they&apos;re learning.</p>
        <p>It can be explored together with a tutor or used independently, at the learner&apos;s own pace.</p>
        <p>Whether someone is picking up a mouse for the first time or becoming more comfortable using online services, there&apos;s room to practise and build confidence.</p>

        <h2>Free to use, with no obligations</h2>
        <p>ComputerSteps is free to use.</p>
        <p>There are no fees, no obligation to become a partner and no requirement to credit the project.</p>
        <p>If you&apos;re a librarian, digital-skills tutor or part of a community organisation using ComputerSteps with your learners, I&apos;d genuinely love to hear from you.</p>
        <p>I&apos;d also welcome suggestions, feedback and ideas for making it more useful.</p>

        <h2>Interested in trying ComputerSteps with your learners?</h2>
        <p>
          <strong>Get in touch:</strong> <a href="mailto:hello@computersteps.com">hello@computersteps.com</a>
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
