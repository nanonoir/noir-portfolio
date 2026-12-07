"use client";

import { useLanguage } from "@/components/providers/language-provider";
import { Container } from "@/components/layout/container";
import { Grid } from "@/components/layout/grid";

export function PortfolioFooter() {
  const { dictionary } = useLanguage();
  const footer = dictionary.footer;
  const year = new Date().getFullYear();

  return (
    <footer className="hairline-t">
      <Container className="pt-10 pb-12">
        <Grid className="md:grid-cols-3 md:items-start" gap="xl">
          <div>
            <p className="font-semibold text-foreground">{footer.name}</p>
            <p className="mono mt-2 text-xs text-muted-foreground">{footer.role}</p>
            <p className="mono mt-2 text-xs text-muted-foreground">{footer.stack}</p>
          </div>
          <div aria-hidden="true" />
          <p className="text-sm text-muted-foreground md:text-right">{footer.copyrightPrefix} {year} {footer.name}</p>
        </Grid>
      </Container>
    </footer>
  );
}
