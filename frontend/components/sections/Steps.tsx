import type { StepsSection } from "@/lib/strapi";

export default function Steps({ data }: { data: StepsSection }) {
  return (
    <section className="mx-3 rounded-[36px] bg-milk px-6 py-12 md:mx-12 md:rounded-[56px] md:px-12 md:py-20">
      {data.title && (
        <h2 className="mb-8 font-display text-4xl leading-none md:mb-12 md:text-center md:text-[52px]">
          {data.title}
        </h2>
      )}

      <ol className="mx-auto grid max-w-275 gap-6 md:grid-cols-3 md:gap-10">
        {data.steps.map((step, i) => (
          <li
            key={step.id}
            className="flex gap-4 md:flex-col md:items-center md:gap-3 md:text-center"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ribbon font-display text-xl text-rose md:size-14 md:text-2xl">
              {i + 1}
            </span>
            <div className="flex flex-col gap-1">
              <span className="font-semibold md:font-display md:text-2xl md:font-normal">
                {step.title}
              </span>
              {step.text && <span className="text-cocoa-soft">{step.text}</span>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}