import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { NotionPageBlock } from "@/data/apps";
import { getAppBySlug } from "@/lib/data";
import CalendarWidget from "@/components/CalendarWidget";
import FaqAccordion from "@/components/FaqAccordion";

function ExternalLinkArrow() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" className="shrink-0" xmlns="http://www.w3.org/2000/svg">
      <path d="M10.6721 0.75C10.6721 0.335787 10.3363 9.16047e-08 9.92212 2.39119e-07L3.17212 -1.8235e-07C2.75791 -1.8235e-07 2.42212 0.335786 2.42212 0.75C2.42212 1.16421 2.75791 1.5 3.17212 1.5H9.17212V7.5C9.17212 7.91421 9.50791 8.25 9.92212 8.25C10.3363 8.25 10.6721 7.91421 10.6721 7.5L10.6721 0.75ZM0.530273 10.1418L1.0606 10.6722L10.4524 1.28033L9.92212 0.75L9.39179 0.21967L-5.66393e-05 9.61152L0.530273 10.1418Z" fill="currentColor"/>
    </svg>
  );
}

function followersEmoji(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes("user")) return "👥";
  if (lower.includes("install")) return "📲";
  if (lower.includes("download")) return "⬇️";
  if (lower.includes("keyword")) return "🔑";
  if (lower.includes("rating")) return "💬";
  if (lower.includes("arppu") || lower.includes("benchmark")) return "📊";
  if (lower.includes("us ")) return "🇺🇸";
  return "📱";
}

function NotionText({
  text,
  links,
  className,
}: {
  text?: string;
  links?: string[];
  className: string;
}) {
  if (!text) return null;
  const firstLink = links?.[0];
  const looksLikeUrl = /^https?:\/\//i.test(text);
  const href = firstLink || (looksLikeUrl ? text : undefined);

  if (!href) return <p className={className}>{text}</p>;

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${className} leading-[1.2] underline underline-offset-4`}>
      {text}
    </a>
  );
}

function NotionHost({ url }: { url: string }) {
  try {
    const host = new URL(url).host.replace(/^www\./i, "");
    return <>{host}</>;
  } catch {
    return <>{url}</>;
  }
}

function NotionBlocks({ blocks }: { blocks: NotionPageBlock[] }) {
  return (
    <div className="flex flex-col gap-[16px] w-full leading-[1.2]">
      {blocks.map((block, index) => (
        <NotionBlockItem key={`notion-${index}`} block={block} blockKey={`notion-${index}`} />
      ))}
    </div>
  );
}

function NotionBlockItem({ block, blockKey }: { block: NotionPageBlock; blockKey: string }) {
  const renderChildren = (children?: NotionPageBlock[]) =>
    children?.map((child, index) => (
      <NotionBlockItem key={`${blockKey}-${index}`} block={child} blockKey={`${blockKey}-${index}`} />
    ));

  switch (block.type) {
    case "heading_1":
      return <NotionText text={block.value} links={block.links} className="font-bold text-[20px] leading-[1.2]" />;
    case "heading_2":
    case "heading_3":
      return <NotionText text={block.value} links={block.links} className="font-bold text-[17px] leading-[1.2]" />;
    case "paragraph":
      return <NotionText text={block.value} links={block.links} className="text-[17px] leading-[1.2]" />;
    case "bulleted_list_item":
      return <NotionText text={block.value ? `• ${block.value}` : undefined} links={block.links} className="text-[17px] leading-[1.2]" />;
    case "numbered_list_item":
      return <NotionText text={block.value} links={block.links} className="text-[17px] leading-[1.2]" />;
    case "quote":
    case "callout":
      return <blockquote className="bg-tag rounded-[16px] p-[12px] text-[17px] leading-[1.2]">{block.value}</blockquote>;
    case "divider":
      return <div className="h-px w-full bg-divider" />;
    case "image":
      if (!block.src) return null;
      return <img src={block.src} alt="Notion detail" loading="lazy" className="w-full h-auto rounded-icon" />;
    case "embed":
    case "bookmark":
      if (!block.url) return null;
      return (
        <a href={block.url} target="_blank" rel="noopener noreferrer" className="bg-tag flex gap-[10px] items-center justify-center px-[15px] py-[10px] rounded-pill text-[17px] no-underline leading-normal w-fit">
          ↗ <NotionHost url={block.url} />
        </a>
      );
    case "toggle":
      return (
        <details className="bg-tag rounded-[16px] p-[12px]">
          <summary className="cursor-pointer text-[17px] font-bold leading-[1.2]">{block.value || "Details"}</summary>
          <div className="flex flex-col gap-[10px] mt-[10px] leading-[1.2]">{renderChildren(block.children)}</div>
        </details>
      );
    case "column_list": {
      const columns = block.children?.filter((child) => child.type === "column") || [];
      if (columns.length === 0) {
        return <div className="flex flex-col gap-[10px]">{renderChildren(block.children)}</div>;
      }
      return (
        <div className="flex flex-col md:flex-row gap-[10px] w-full">
          {columns.map((column, index) => (
            <div key={`${blockKey}-col-${index}`} className="flex flex-col gap-[10px] flex-[1_0_0]">
              {renderChildren(column.children)}
            </div>
          ))}
        </div>
      );
    }
    case "column":
      return <div className="flex flex-col gap-[10px]">{renderChildren(block.children)}</div>;
    default:
      return null;
  }
}

const DUPLICATE_SECTION_PATTERNS: RegExp[] = [
  /^about$/i,
  /highlights?/i,
  /screenshots?/i,
  /user acquisition/i,
  /opportunit/i,
  /^faq/i,
  /have more questions/i,
  /interested/i,
  /contact/i,
  /book(ing)?/i,
  /calendar/i,
  /developer/i,
];

function shouldExcludeHeading(value?: string): boolean {
  if (!value) return false;
  return DUPLICATE_SECTION_PATTERNS.some((pattern) => pattern.test(value));
}

function normalizeText(value?: string): string {
  return (value ?? "").toLowerCase().replace(/\s+/g, " ").trim();
}

function normalizeUrl(value?: string): string {
  if (!value) return "";
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`.replace(/\/+$/, "").toLowerCase();
  } catch {
    return value.trim().toLowerCase();
  }
}

function looksLikeHighlightValue(value?: string): boolean {
  if (!value) return false;
  return /[$€£]/.test(value) || /^⭐\s*\d/i.test(value) || /annual recurring revenue|ios rating/i.test(value);
}

function isDuplicateNotionBlock(
  block: NotionPageBlock,
  options: {
    about: string;
    appStoreLink?: string;
    playStoreLink?: string;
    screenshotsImage: string;
    opportunities: string[];
  },
): boolean {
  if (block.type === "image") {
    return normalizeUrl(block.src) === normalizeUrl(options.screenshotsImage);
  }

  if (block.type === "embed" || block.type === "bookmark") {
    const blockUrl = normalizeUrl(block.url);
    return (
      blockUrl.length > 0 &&
      (blockUrl === normalizeUrl(options.appStoreLink) || blockUrl === normalizeUrl(options.playStoreLink))
    );
  }

  const normalizedValue = normalizeText(block.value);
  if (!normalizedValue) return false;

  if (
    normalizedValue === normalizeText(options.about) ||
    options.opportunities.some((item) => normalizedValue === normalizeText(item))
  ) {
    return true;
  }

  if (block.type === "heading_1" && looksLikeHighlightValue(block.value)) {
    return true;
  }

  if (/annual recurring revenue|ios rating/i.test(normalizedValue)) {
    return true;
  }

  return false;
}

function filterDuplicateNotionSections(
  blocks: NotionPageBlock[],
  options: {
    about: string;
    appStoreLink?: string;
    playStoreLink?: string;
    screenshotsImage: string;
    opportunities: string[];
  },
): NotionPageBlock[] {
  const filtered: NotionPageBlock[] = [];
  let excludeCurrentHeadingSection = false;
  let seenUsefulHeading = false;

  for (const block of blocks) {
    if (block.type === "heading_1") {
      excludeCurrentHeadingSection = shouldExcludeHeading(block.value);
      if (excludeCurrentHeadingSection) continue;
      if (isDuplicateNotionBlock(block, options)) continue;
      seenUsefulHeading = true;
    }

    if (excludeCurrentHeadingSection) continue;
    if (!seenUsefulHeading) continue;
    if (isDuplicateNotionBlock(block, options)) continue;

    if (block.children?.length) {
      const children = filterDuplicateNotionSections(block.children, options);
      if (children.length > 0 || block.value || block.src || block.url) {
        filtered.push({ ...block, children: children.length > 0 ? children : undefined });
      }
      continue;
    }

    filtered.push(block);
  }

  return filtered;
}

export const dynamic = "force-dynamic";

export default async function AppDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = await getAppBySlug(slug);
  if (!app) notFound();
  const filteredNotionBlocks = app.notionPageBlocks
    ? filterDuplicateNotionSections(app.notionPageBlocks, {
        about: app.about,
        appStoreLink: app.appStoreLink,
        playStoreLink: app.playStoreLink,
        screenshotsImage: app.screenshotsImage,
        opportunities: app.opportunities,
      })
    : [];
  const hasNotionPageBlocks = filteredNotionBlocks.length > 0;
  const hasNotionDetailBlocks = Boolean(app.notionDetailBlocks?.length) && !hasNotionPageBlocks;

  return (
    <main className="flex justify-center w-full px-[10px] pb-[40px]">
      <div className="ehvm-slide-up bg-card flex flex-col gap-[20px] items-start p-[15px] rounded-card w-full max-w-[500px]">
        {/* Top Header */}
        <div className="flex gap-[10px] items-center w-full">
          <div className="relative shrink-0 size-[100px] rounded-icon shadow-icon overflow-hidden">
            <Image src={app.icon} alt={app.name} fill className="object-cover" />
          </div>
          <div className="flex flex-[1_0_0] flex-col h-full items-start justify-between min-h-[100px]">
            <div className="flex items-start justify-between w-full">
              <div className="flex flex-[1_0_0] flex-col gap-[4px] items-start leading-[1.2]">
                <p className="font-bold text-[20px] w-full">{app.name}</p>
                <p className="text-[12px] w-full">{app.subtitle}</p>
              </div>
              <Link href="/apps" className="bg-primary flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0 no-underline">
                <span className="text-[12px] leading-[1.2] text-primary-text">Close</span>
              </Link>
            </div>
            <div className="flex gap-[5px] items-center w-full">
              <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
                <span className="text-[12px] leading-[1.2]">💰{app.mrr} mrr</span>
              </div>
              {app.rating > 0 && (
                <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
                  <span className="text-[12px] leading-[1.2]">⭐{app.rating}</span>
                </div>
              )}
              {app.followers && (
                <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
                  <span className="text-[12px] leading-[1.2]">📱{app.followers}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* About */}
        <div className="flex flex-col gap-[10px] w-full leading-[1.2]">
          <p className="font-bold text-[20px]">About</p>
          <p className="text-[17px]">{app.about}</p>
        </div>

        {/* Links */}
        {(app.appStoreLink || app.playStoreLink) && (
          <div className="flex gap-[10px] items-start">
            {app.appStoreLink && (
              <a href={app.appStoreLink} className="bg-primary flex gap-[10px] items-center justify-center px-[15px] py-[10px] rounded-pill text-[17px] text-primary-text no-underline leading-normal">
                App Store
                <ExternalLinkArrow />
              </a>
            )}
            {app.playStoreLink && (
              <a href={app.playStoreLink} className="bg-primary flex gap-[10px] items-center justify-center px-[15px] py-[10px] rounded-pill text-[17px] text-primary-text no-underline leading-normal">
                Play Store
                <ExternalLinkArrow />
              </a>
            )}
          </div>
        )}

        {/* Highlights */}
        <div className="flex flex-col gap-[12px] w-full leading-[1.2]">
          <p className="font-bold text-[20px]">Highlights</p>
          <div className="flex items-start justify-between w-full text-center">
            {app.highlights.mrr && app.highlights.mrr !== "—" && (
              <div className="flex flex-[1_0_0] flex-col gap-[6px] items-center">
                <div className="font-bold text-[20px]">
                  <p>💰</p>
                  <p>{app.highlights.mrr}</p>
                </div>
                <p className="text-[12px] text-muted">Monthly Recurring Revenue</p>
              </div>
            )}
            {app.highlights.rating && app.highlights.rating !== "—" && (
              <div className="flex flex-[1_0_0] flex-col gap-[6px] items-center">
                <div className="font-bold text-[20px]">
                  <p>⭐</p>
                  <p>{app.highlights.rating}</p>
                </div>
                <p className="text-[12px] text-muted">{app.highlights.ratingLabel}</p>
              </div>
            )}
            {app.highlights.followers && app.highlights.followers !== "—" && (
              <div className="flex flex-[1_0_0] flex-col gap-[6px] items-center">
                <div className="font-bold text-[20px]">
                  <p>{followersEmoji(app.highlights.followersLabel)}</p>
                  <p>{app.highlights.followers}</p>
                </div>
                <p className="text-[12px] text-muted">{app.highlights.followersLabel}</p>
              </div>
            )}
          </div>
        </div>

        {/* App Screenshots */}
        <div className="relative w-full aspect-[1592/820] overflow-hidden">
          <Image
            src={app.screenshotsImage}
            alt="App screenshots"
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 500px"
            priority
          />
        </div>

        {/* Full Notion Content */}
        {hasNotionPageBlocks && (
          <div className="flex flex-col gap-[10px] w-full leading-[1.2]">
            <p className="font-bold text-[20px]">Details</p>
            <NotionBlocks blocks={filteredNotionBlocks} />
          </div>
        )}

        {/* User Acquisition */}
        {!hasNotionDetailBlocks && (app.userAcquisition.paid.length > 0 || app.userAcquisition.organic.length > 0) && (
          <div className="flex flex-col gap-[10px] w-full">
            <p className="font-bold text-[20px] leading-[1.2]">User Acquisition</p>

            {app.userAcquisition.paid.length > 0 && (
              <>
                <p className="font-bold text-[17px] h-[40px] flex items-center">Paid</p>
                {app.userAcquisition.paid.map((ch) => (
                  <div key={ch.name} className="flex gap-[18px] h-[75px] items-center w-full">
                    {ch.link ? (
                      <a href={ch.link} target="_blank" rel="noopener noreferrer" className="relative shrink-0 size-[75px] bg-tag rounded-icon overflow-hidden flex items-center justify-center">
                        <Image src={ch.icon} alt={ch.name} width={36} height={36} className="object-contain" />
                      </a>
                    ) : (
                      <div className="relative shrink-0 size-[75px] bg-tag rounded-icon overflow-hidden flex items-center justify-center">
                        <Image src={ch.icon} alt={ch.name} width={36} height={36} className="object-contain" />
                      </div>
                    )}
                    <div className="flex flex-[1_0_0] items-center justify-between">
                      <div className="flex flex-col gap-[5px] leading-[1.2]">
                        <p className="text-[17px]">{ch.name}</p>
                        <p className="text-[12px]">{ch.subtitle}</p>
                      </div>
                      {ch.link ? (
                        <a href={ch.link} target="_blank" rel="noopener noreferrer" className={`flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0 no-underline ${ch.metricStyle === "dark" ? "bg-primary" : "bg-tag"}`}>
                          <span className={`text-[12px] leading-[1.2] ${ch.metricStyle === "dark" ? "text-primary-text" : "text-foreground"}`}>{ch.metric}</span>
                        </a>
                      ) : (
                        <div className={`flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0 ${ch.metricStyle === "dark" ? "bg-primary" : "bg-tag"}`}>
                          <span className={`text-[12px] leading-[1.2] ${ch.metricStyle === "dark" ? "text-primary-text" : "text-foreground"}`}>{ch.metric}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}

            {app.userAcquisition.organic.length > 0 && (
              <>
                <p className="font-bold text-[17px] h-[40px] flex items-center">Organic</p>
                {app.userAcquisition.organic.map((ch) => (
                  <div key={ch.name} className="flex gap-[18px] h-[75px] items-center w-full">
                    {ch.link ? (
                      <a href={ch.link} target="_blank" rel="noopener noreferrer" className="relative shrink-0 size-[75px] bg-tag rounded-icon overflow-hidden flex items-center justify-center">
                        <Image src={ch.icon} alt={ch.name} width={36} height={36} className="object-contain" />
                      </a>
                    ) : (
                      <div className="relative shrink-0 size-[75px] bg-tag rounded-icon overflow-hidden flex items-center justify-center">
                        <Image src={ch.icon} alt={ch.name} width={36} height={36} className="object-contain" />
                      </div>
                    )}
                    <div className="flex flex-[1_0_0] items-center justify-between">
                      <div className="flex flex-col gap-[5px] leading-[1.2]">
                        <p className="text-[17px]">{ch.name}</p>
                        <p className="text-[12px]">{ch.subtitle}</p>
                      </div>
                      {ch.link ? (
                        <a href={ch.link} target="_blank" rel="noopener noreferrer" className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0 no-underline">
                          <span className="text-[12px] leading-[1.2] text-foreground">{ch.metric}</span>
                        </a>
                      ) : (
                        <div className="bg-tag flex h-[27px] items-center justify-center p-[10px] rounded-pill shrink-0">
                          <span className="text-[12px] leading-[1.2]">{ch.metric}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {hasNotionDetailBlocks && (
          <div className="flex flex-col gap-[10px] w-full leading-[1.2]">
            <p className="font-bold text-[20px]">User Acquisition</p>
            <div className="flex flex-col gap-[10px]">
              {app.notionDetailBlocks!.map((block, i) => {
                if (block.type === "heading" && block.value) {
                  return <p key={`${block.type}-${i}`} className="font-bold text-[17px]">{block.value}</p>;
                }

                if (block.type === "text" && block.value) {
                  return <p key={`${block.type}-${i}`} className="text-[17px]">{block.value}</p>;
                }

                if (block.type === "quote" && block.value) {
                  return (
                    <blockquote key={`${block.type}-${i}`} className="bg-tag rounded-[16px] p-[12px] text-[17px]">
                      {block.value}
                    </blockquote>
                  );
                }

                if (block.type === "image" && block.src) {
                  return (
                    <div key={`${block.type}-${i}`} className="relative w-full h-[220px] md:h-[280px] rounded-icon overflow-hidden">
                      <Image src={block.src} alt="Notion detail" fill className="object-cover" />
                    </div>
                  );
                }

                if (block.type === "divider") {
                  return <div key={`${block.type}-${i}`} className="h-px w-full bg-divider" />;
                }

                return null;
              })}
            </div>
          </div>
        )}

        {/* Opportunities */}
        {app.opportunities.length > 0 && (
          <div className="flex flex-col gap-[10px] w-full leading-[1.2]">
            <p className="font-bold text-[20px]">Opportunities</p>
            <div className="text-[17px] flex flex-col gap-[16px]">
              {app.opportunities.map((opp, i) => (
                <p key={i}>{opp}</p>
              ))}
            </div>
          </div>
        )}

        {/* Developer Country */}
        <div className="flex flex-col gap-[10px] w-full leading-[1.2]">
          <p className="font-bold text-[20px]">Developers country</p>
          <p className="text-[17px]">{app.developerFlag} {app.developerCountry}</p>
        </div>

        {/* FAQs */}
        {app.faqs.length > 0 && (
          <FaqAccordion faqs={app.faqs} />
        )}

        {/* Contact */}
        <div className="flex flex-col gap-[10px] w-full">
          <div className="flex flex-col gap-[10px] leading-[1.2]">
            <p className="font-bold text-[20px]">Interested?</p>
            <p className="text-[17px]">If you have more questions, reach out or book a call with your POC</p>
          </div>
          <div className="flex gap-[10px] items-center w-full">
            <div className="relative size-[97px] rounded-icon shadow-icon overflow-hidden shrink-0">
              <Image src={app.contact.image} alt={app.contact.name} fill className="object-cover" />
            </div>
            <div className="flex flex-col gap-[10px] flex-[1_0_0]">
              <a href={`mailto:${app.contact.email}`} className="bg-primary flex gap-[10px] items-center justify-center px-[15px] py-[10px] rounded-pill text-[14px] text-primary-text no-underline leading-normal">
                📫 {app.contact.email}
              </a>
              <a href={`tel:${app.contact.phone}`} className="bg-primary flex gap-[10px] items-center justify-center px-[15px] py-[10px] rounded-pill text-[14px] text-primary-text no-underline leading-normal">
                ☎️ {app.contact.phone}
              </a>
            </div>
          </div>
        </div>

        {/* Calendar */}
        <CalendarWidget
          hostName={app.contact.name}
          hostImage={app.contact.image}
          title="M&A Questions"
          duration="15m"
          platform="Google Meet"
          timezone="Europe/Berlin"
        />
      </div>
    </main>
  );
}
