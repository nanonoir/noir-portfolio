"use client";

import { toast } from "sonner";

import { Cluster } from "@/components/layout/cluster";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Stack } from "@/components/layout/stack";
import { useTheme } from "@/components/providers/theme-provider";
import { Button } from "@/components/ui/raw/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/raw/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/raw/select";
import { Toaster } from "@/components/ui/raw/sonner";

const reasons = [
  { value: "project", label: "Project" },
  { value: "job", label: "Job opportunity" },
  { value: "other", label: "Other" },
];

export function RawProbe() {
  const { theme, toggleTheme } = useTheme();

  return (
    <main data-testid="raw-probe">
      <Section>
        <Container>
          <Stack gap="lg">
            <Stack gap="sm">
              <p className="mono text-xs tracking-[0.18em] text-muted-foreground uppercase">Foundation probe</p>
              <h1 className="text-4xl font-semibold">RAW on Neue Montreal</h1>
              <p className="max-w-prose text-body-foreground">
                Regular 400, <em>Italic 400</em> and <strong className="font-semibold">Semibold 600</strong>, with IBM
                Plex Mono as the secondary face.
              </p>
            </Stack>

            <Cluster>
              <Button data-testid="probe-theme-toggle" onClick={toggleTheme} variant="outline">
                Theme: {theme}
              </Button>
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button disabled>Disabled</Button>
            </Cluster>

            <Cluster>
              <Dialog>
                <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Dialog in the active theme</DialogTitle>
                    <DialogDescription>
                      Rendered in a body portal. It inherits the RAW scope and the theme from the document.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter showCloseButton>
                    <Button onClick={() => toast("Toast from inside the dialog")}>Show toast</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Select defaultValue="project" items={reasons}>
                <SelectTrigger aria-label="Reason" className="min-w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {reasons.map((reason) => (
                    <SelectItem key={reason.value} value={reason.value}>
                      {reason.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button onClick={() => toast("Saved", { description: "Toast in the active theme." })} variant="secondary">
                Show toast
              </Button>
            </Cluster>

            <div className="rounded-md border border-border bg-card p-6">
              <p className="text-card-foreground">Card surface on paper, with the approved hairline border.</p>
              <p className="mt-2 text-sm text-muted-foreground">Muted foreground on card.</p>
            </div>
          </Stack>
        </Container>
      </Section>
      <Toaster />
    </main>
  );
}
