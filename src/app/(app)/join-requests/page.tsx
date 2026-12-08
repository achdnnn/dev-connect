import type { Metadata } from "next";
import {
  IncomingJoinRequestList,
  SentJoinRequestList,
} from "@/components/projects/join-request-review-list";
import { EmptyState } from "@/components/ui/empty-state";
import { UsersIcon } from "@/components/ui/icons";
import { requireUser } from "@/lib/auth";
import { listIncomingJoinRequests, listMySentJoinRequests } from "@/lib/membership";

export const metadata: Metadata = {
  title: "Permintaan Bergabung",
};

export default async function JoinRequestsPage() {
  const user = await requireUser("/join-requests");
  const [incoming, sent] = await Promise.all([
    listIncomingJoinRequests(user.id),
    listMySentJoinRequests(user.id),
  ]);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Permintaan Bergabung
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Tinjau calon kontributor untuk proyek Anda dan pantau status pengajuan Anda ke proyek
          lain.
        </p>
      </header>

      <section aria-labelledby="incoming-requests-title" className="space-y-4">
        <h2 id="incoming-requests-title" className="text-xl font-semibold text-ink">
          Permintaan Masuk ({incoming.length})
        </h2>
        {incoming.length === 0 ? (
          <EmptyState
            icon={<UsersIcon className="h-6 w-6" />}
            title="Belum ada permintaan masuk"
            description="Saat pengguna lain mengajukan diri ke proyek terbuka milik Anda, daftarnya akan muncul di sini."
          />
        ) : (
          <IncomingJoinRequestList items={incoming} />
        )}
      </section>

      <section aria-labelledby="sent-requests-title" className="space-y-4">
        <h2 id="sent-requests-title" className="text-xl font-semibold text-ink">
          Pengajuan Saya ({sent.length})
        </h2>
        {sent.length === 0 ? (
          <EmptyState
            title="Belum ada pengajuan bergabung"
            description="Temukan proyek yang sesuai skill Anda dan ajukan permintaan bergabung."
            actionLabel="Jelajahi Proyek"
            actionHref="/projects"
          />
        ) : (
          <SentJoinRequestList items={sent} />
        )}
      </section>
    </div>
  );
}
