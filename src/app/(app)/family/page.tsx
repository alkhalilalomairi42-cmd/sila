import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { AddChildForm } from "@/features/children/components/add-child-form";
import { ChildItem } from "@/features/children/components/child-item";
import { childAccountsEnabled } from "@/features/children/config";
import { getChildren } from "@/features/children/queries";
import { InviteCodeCard } from "@/features/family/components/invite-code-card";
import { MemberList } from "@/features/family/components/member-list";
import { getFamily, getFamilyMembers, getInviteCode } from "@/features/family/queries";
import { ar } from "@/i18n/ar";
import { requireMember } from "@/lib/dal/session";

export const metadata: Metadata = { title: ar.family.title };

const tc = ar.children;

const FamilyPage = async () => {
  const member = await requireMember();
  const showChildren = member.role === "parent" && childAccountsEnabled();
  const [family, members, inviteCode, children] = await Promise.all([
    getFamily(member),
    getFamilyMembers(member),
    // Teens never see the code; the database refuses them as well.
    member.role === "parent" ? getInviteCode() : null,
    showChildren ? getChildren() : [],
  ]);

  return (
    <>
      <PageHeader title={family.name} subtitle={ar.family.title} />
      {inviteCode ? <InviteCodeCard code={inviteCode} /> : null}
      <MemberList members={members} currentUserId={member.id} />

      {showChildren ? (
        <Card className="grid gap-3">
          <div>
            <h2 className="text-[15px] font-semibold">{tc.title}</h2>
            <p className="text-[13px] text-muted-foreground">{tc.intro}</p>
          </div>
          <p className="rounded-lg bg-warning-soft px-3 py-2 text-[13px] text-warning">
            {tc.reviewNote}
          </p>
          {children.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tc.empty}</p>
          ) : (
            <ul className="grid gap-2">
              {children.map((child) => (
                <li key={child.id}>
                  <ChildItem child={child} />
                </li>
              ))}
            </ul>
          )}
          <details className="text-sm">
            <summary className="cursor-pointer py-1 font-medium text-primary">
              {tc.add.heading}
            </summary>
            <div className="mt-2">
              <AddChildForm />
            </div>
          </details>
        </Card>
      ) : null}
    </>
  );
};

export default FamilyPage;
