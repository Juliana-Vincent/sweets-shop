import { ChevronIcon } from "./icons";

type Props = { title: string; text: string; open?: boolean };

export default function Accordion({ title, text, open }: Props) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronIcon className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <p className="whitespace-pre-line pb-5 leading-relaxed text-cocoa-soft">{text}</p>
    </details>
  );
}
