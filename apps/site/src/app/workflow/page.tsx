import { catalogue } from "@bas/catalog/generated/catalog";
import type { Metadata } from "next";
import { WorkflowRail } from "@/components/workflow-rail";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "AI agent delivery workflow",
  description:
    "See how repository intake, planning, design, secure implementation, verification, and handoff form one accountable AI-agent delivery workflow.",
  path: "/workflow",
});

export default function WorkflowPage() {
  return (
    <section className="shell section page-intro">
      <p className="overline">Delivery lifecycle</p>
      <h1>From repository truth to handoff.</h1>
      <p className="section-lede muted">
        BAS skills work as one accountable lifecycle, not isolated prompt fragments. Select a stage
        to inspect the supporting packages.
      </p>
      <WorkflowRail skills={catalogue.skills} />
    </section>
  );
}
