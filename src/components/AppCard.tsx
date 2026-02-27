import Image from "next/image";
import Link from "next/link";
import type { App } from "@/lib/data";

export default function AppCard({ app }: { app: App }) {
  return (
    <Link
      href={`/apps/${app.slug}`}
      className="bg-card flex flex-[1_0_0] items-center max-w-[382px] min-w-[335px] p-[15px] rounded-card no-underline text-foreground"
    >
      <div className="flex flex-[1_0_0] gap-[10px] items-center">
        <div className="relative shrink-0 size-[100px] rounded-icon shadow-icon overflow-hidden">
          <Image src={app.icon} alt={app.name} fill className="object-cover" />
        </div>
        <div className="flex flex-[1_0_0] flex-col h-full items-start justify-between min-h-[100px]">
          <div className="flex items-start justify-between w-full">
            <div className="flex flex-[1_0_0] flex-col gap-[4px] items-start leading-[1.2]">
              <p className="font-bold text-[20px] w-full">{app.name}</p>
              <p className="text-[12px] w-full">{app.subtitle}</p>
            </div>
            <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
              <span className="text-[12px] leading-[1.2]">More</span>
            </div>
          </div>
          <div className="flex gap-[5px] items-center">
            <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
              <span className="text-[12px] leading-[1.2]">💰{app.mrr} mrr</span>
            </div>
            <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
              <span className="text-[12px] leading-[1.2]">{app.platformEmoji} {app.platform}</span>
            </div>
            {app.rating > 0 && (
              <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
                <span className="text-[12px] leading-[1.2]">⭐ {app.rating}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
