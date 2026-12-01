import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CompanionChat } from "@/features/companion/components/companion-chat";
import { getCompanionView } from "@/features/companion/queries";
import { ar } from "@/i18n/ar";
import { requireMember } from "@/lib/dal/session";

const t = ar.companion;

export const metadata: Metadata = { title: t.title };

const CompanionPage = async () => {
  const member = await requireMember();
  const view = await getCompanionView();
  const isTeen = member.role === "teen";
  const intro = isTeen ? t.teenIntro : t.parentIntro;
  const suggestions = isTeen ? t.teenSuggestions : t.parentSuggestions;

  return (
    <>
      <PageHeader title={t.title} />
      <CompanionChat
        intro={intro}
        messages={view.messages}
        configured={view.configured}
        suggestions={suggestions}
      />
    </>
  );
};

export default CompanionPage;
