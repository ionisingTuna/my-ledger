import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Download,
  Github,
  Keyboard,
  Lock,
  Search,
  SunMoon,
  Wallet,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const features = [
  {
    icon: Lock,
    title: "Private by design",
    body: "Your transactions stay in this browser. No account or bank connection is needed.",
  },
  {
    icon: Wallet,
    title: "The whole picture",
    body: "Balance, income and expenses, plus this month's net, always at the top where you need them.",
  },
  {
    icon: Search,
    title: "Find anything fast",
    body: "Search descriptions and filter by type or category, with the filtered total shown as you narrow down.",
  },
  {
    icon: Download,
    title: "Your data, portable",
    body: "Download a JSON backup or export a CSV for spreadsheets. Use that backup to move your ledger to another device.",
  },
  {
    icon: SunMoon,
    title: "Light and dark",
    body: "Follows your device by default, with a toggle when you want to pick a side.",
  },
  {
    icon: Keyboard,
    title: "Quick to use",
    body: "Press N in the ledger to add a transaction. Deleted the wrong one? Undo brings it straight back.",
  },
];

const steps = [
  {
    title: "Open the app",
    body: "No sign-up, email address or password needed.",
  },
  {
    title: "Add your first transaction",
    body: "Amounts work as 12.50 or 12,50. Or load the examples and look around first.",
  },
  {
    title: "Download a backup now and then",
    body: "One click keeps a copy of your ledger safe, wherever you want to keep it.",
  },
];

const faqs = [
  {
    q: "Where is my data stored?",
    a: "In your browser's local storage, on this device only. The app does not upload your transactions. Tabs in the same browser stay in sync.",
  },
  {
    q: "Do I need an account?",
    a: "No. Open the ledger and start adding transactions.",
  },
  {
    q: "Can I move to another device?",
    a: "Yes. Download a JSON backup on this device and import it in the app on the other one. Importing replaces the ledger there and reports anything it skipped.",
  },
  {
    q: "What happens if I clear my browser data?",
    a: "Clearing site data deletes the ledger with it, so keep a downloaded backup. If saved data ever cannot be read, the app starts empty and keeps the unreadable data aside instead of overwriting it.",
  },
  {
    q: "What does it cost?",
    a: "My Ledger is free to use.",
  },
];

const HeroPreview = () => (
  <div
    className="rounded-2xl border border-border/60 bg-card shadow-xl shadow-primary/5 overflow-hidden"
    aria-hidden="true"
  >
    <div className="flex items-center gap-2 border-b border-border/50 bg-card/80 px-4 py-2.5">
      <div className="p-1.5 rounded-lg bg-primary/10">
        <BookOpen className="w-4 h-4 text-primary" />
      </div>
      <span className="text-sm font-semibold tracking-tight">Ledger</span>
      <span className="ml-auto text-[11px] text-muted-foreground">
        Sample data
      </span>
    </div>
    <div className="p-4 sm:p-5 space-y-4">
      <div className="rounded-xl bg-gradient-to-br from-blue-700 to-blue-800 p-4 text-primary-foreground">
        <p className="text-xs opacity-80">Total balance</p>
        <p className="text-2xl font-bold font-mono tracking-tight">€2,340.50</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border/60 p-3">
          <p className="text-[11px] text-muted-foreground">Income this month</p>
          <p className="text-sm font-semibold font-mono text-emerald-700 dark:text-emerald-300">+€2,800.00</p>
        </div>
        <div className="rounded-xl border border-border/60 p-3">
          <p className="text-[11px] text-muted-foreground">Expenses this month</p>
          <p className="text-sm font-semibold font-mono text-rose-700 dark:text-rose-300">-€1,120.75</p>
        </div>
      </div>
      <div className="space-y-2">
        {[
          { label: "Salary", amount: "+€2,800.00", positive: true },
          { label: "Groceries", amount: "-€84.20", positive: false },
          { label: "Train ticket", amount: "-€29.90", positive: false },
        ].map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between rounded-lg border border-border/40 px-3 py-2"
          >
            <span className="text-xs font-medium">{row.label}</span>
            <span
              className={`text-xs font-mono font-semibold ${
                row.positive ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"
              }`}
            >
              {row.amount}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const Landing = () => (
  <div className="min-h-screen bg-background">
    <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 rounded-xl bg-primary/10 shrink-0">
              <BookOpen className="h-5 w-5 text-primary sm:h-6 sm:w-6" />
            </div>
            <span className="whitespace-nowrap text-base font-bold tracking-tight sm:text-xl">My Ledger</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <ThemeToggle />
            <Button asChild size="sm" className="bg-blue-700 hover:bg-blue-800">
              <Link to="/app">Open the app</Link>
            </Button>
          </div>
        </div>
      </div>
    </header>

    <main>
      <section className="container mx-auto px-4 pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="max-w-xl">
            <p className="mb-3 text-sm font-semibold text-blue-700 dark:text-blue-300">
              Personal spending tracker · EUR
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-balance leading-tight">
              Track every euro, without an account
            </h1>
            <p className="mt-4 text-lg text-muted-foreground text-balance">
              See what came in, what went out, and what’s left. Your transactions stay in this browser.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="px-5 sm:px-8 bg-blue-700 hover:bg-blue-800">
                <Link to="/app">
                  Open the app
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="px-5 sm:px-8">
                <a href="#how-it-works">How it works</a>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Free to use. No sign-up or bank connection.
            </p>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="border-t border-border/50 bg-card/30">
        <div className="container mx-auto px-4 py-16 sm:py-20">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center text-balance">
            What you can do with My Ledger
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-border/60 bg-card p-5"
              >
                <div className="p-2 rounded-xl bg-primary/10 w-fit">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="mt-3 font-semibold tracking-tight">{feature.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20">
        <div className="container mx-auto px-4 py-16 sm:py-20">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center text-balance">
            Start with one transaction
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl border border-border/60 bg-card p-5"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-bold font-mono">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button asChild size="lg" className="px-5 sm:px-8 bg-blue-700 hover:bg-blue-800">
              <Link to="/app">
                Open the app
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-t border-border/50 bg-card/30">
        <div className="container mx-auto px-4 py-16 sm:py-20 max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-center text-balance">
            Common questions
          </h2>
          <Accordion type="single" collapsible className="mt-8">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.q} value={`faq-${index}`}>
                <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section>
        <div className="container mx-auto px-4 py-16 sm:py-20 text-center">
          <h2 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-balance">
            Open your ledger
          </h2>
          <p className="mt-3 text-muted-foreground max-w-md mx-auto text-balance">
            Start with an empty ledger or load the examples. Either way, it only
            lives in your browser.
          </p>
          <div className="mt-8">
            <Button asChild size="lg" className="px-5 sm:px-8 bg-blue-700 hover:bg-blue-800">
              <Link to="/app">
                Open the app
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>

    <footer className="border-t border-border/50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground">My Ledger</span>
            <span>· private by design</span>
          </div>
          <a
            href="https://github.com/ionisingTuna/my-ledger"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <Github className="w-4 h-4" />
            Source on GitHub
          </a>
        </div>
      </div>
    </footer>
  </div>
);

export default Landing;
