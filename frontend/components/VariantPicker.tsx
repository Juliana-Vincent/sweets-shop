"use client";
import Image from "next/image";
import type { VariantGroup } from "@/lib/strapi";
import { strapiMedia } from "@/lib/media";
import type { SelectedVariant } from "@/lib/cart-types";

type Props = {
  groups: VariantGroup[];
  selected: SelectedVariant[];
  onSelect: (groupId: number, optionId: number, groupName: string, label: string) => void;
};

export default function VariantPicker({ groups, selected, onSelect }: Props) {
  if (groups.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => {
        const activeId = selected.find((s) => s.groupId === group.id)?.optionId;

        return (
          <fieldset key={group.id} className="flex flex-col gap-3">
            <legend className="font-medium">{group.name}</legend>
            <div className="flex flex-wrap gap-3">
              {group.options.map((option) => {
                const img = strapiMedia(option.image?.url);
                const active = activeId === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={!option.available}
                    aria-pressed={active}
                    onClick={() => onSelect(group.id, option.id, group.name, option.label)}
                    className={`flex items-center gap-2.5 rounded-full border-[1.5px] py-1.5 pl-1.5 pr-4 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      active ? "border-rose bg-ribbon" : "border-line bg-milk hover:border-rose/50"
                    }`}
                  >
                    {img && (
                      <span className="relative size-9 overflow-hidden rounded-full bg-ribbon">
                        <Image src={img} alt="" fill sizes="36px" className="object-cover" />
                      </span>
                    )}
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}