import { Card } from "@/components/ui/card";
import { ar } from "@/i18n/ar";
import type { FamilyMember } from "../queries";

type MemberListProps = {
  members: FamilyMember[];
  currentUserId: string;
};

export const MemberList = ({ members, currentUserId }: MemberListProps) => (
  <Card>
    <h2 className="mb-1 text-[15px] font-semibold">{ar.family.members}</h2>
    <ul className="divide-y divide-border">
      {members.map((member) => (
        <li key={member.id} className="flex items-center justify-between gap-3 py-3">
          <span className="font-medium">
            {member.displayName}
            {member.id === currentUserId ? (
              <span className="ms-2 text-[13px] font-normal text-muted-foreground">
                ({ar.family.you})
              </span>
            ) : null}
          </span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
            {ar.roles[member.role]}
          </span>
        </li>
      ))}
    </ul>
  </Card>
);
