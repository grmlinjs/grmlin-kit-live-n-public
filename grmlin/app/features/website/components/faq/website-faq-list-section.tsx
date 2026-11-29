import { Link } from "~/features/website/components/parts/website-parts-link-shims"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~ui/primitives/accordion"
import { cn } from "~ui/lib/utils"

export type FaqCategory = {
  title: string
  questions: { question: string; answer: string }[]
}

export const faqCategories: FaqCategory[] = [
  {
    title: "Getting started",
    questions: [
      {
        question: "What do I get on day one?",
        answer:
          "A static website and blog, sign-up and login, an app area at /app, a Postgres database, transactional email and an SEO setup, all in one codebase on your own domain.",
      },
      {
        question: "Do I need to be an expert to use it?",
        answer:
          "No. If you know React you can ship with it. Every part is plain code you can read, change or delete, and one config file switches features on and off.",
      },
      {
        question: "Where can I host it?",
        answer:
          "Anywhere: Netlify as a static site plus functions, or any Node host and Docker with server rendering. Switch between the two with one line.",
      },
    ],
  },
  {
    title: "Billing & accounts",
    questions: [
      {
        question: "Can I charge for my product?",
        answer:
          "Yes. Polar is the default (they act as merchant of record and handle sales tax for you), and Stripe is supported too.",
      },
      {
        question: "Do I own my users' data?",
        answer:
          "Yes. Users and sessions live in your own Postgres database. No third-party auth service holds your customers.",
      },
    ],
  },
  {
    title: "Other questions",
    questions: [
      {
        question: "Is it free?",
        answer:
          "Yes, it's MIT licensed. Use it for as many projects as you like, commercial or not.",
      },
      {
        question: "How do I get help?",
        answer:
          "Read the docs, or use the contact page and we'll get back to you.",
      },
    ],
  },
]

export const FAQ = ({
  headerTag = "h2",
  className,
  className2,
}: {
  headerTag?: "h1" | "h2"
  className?: string
  className2?: string
}) => {
  return (
    <section className={cn("py-28 lg:py-32", className)}>
      <div>
        <div
          className={cn(
            "grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16",
            className2
          )}
        >
          <div className="space-y-4">
            {headerTag === "h1" ? (
              <h1 className="text-[clamp(2.25rem,5vw,4rem)] uppercase">
                Got questions?
              </h1>
            ) : (
              <h2 className="text-[clamp(2rem,4.5vw,3.5rem)]">
                Got questions?
              </h2>
            )}
            <p className="max-w-md text-lg text-foreground/80">
              If you can't find what you're looking for,{" "}
              <Link href="/contact" className="web-link">
                get in touch
              </Link>
              .
            </p>
          </div>

          <div className="grid gap-6 text-start">
            {faqCategories.map((category, categoryIndex) => (
              <div key={category.title} className="">
                <h3 className="web-mono border-b border-foreground pb-3 text-muted-foreground">
                  {category.title}
                </h3>
                <Accordion className="w-full">
                  {category.questions.map((item, i) => (
                    <AccordionItem key={i} value={`${categoryIndex}-${i}`}>
                      <AccordionTrigger>{item.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
