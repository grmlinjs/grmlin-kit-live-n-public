// The components every MDX page gets: Fumadocs' defaults plus this site's
// headings and dark code blocks.
import { cn } from '@docs/lib/utils';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    h2: ({ className, ...props }) => (
      <defaultMdxComponents.h2 className={cn(className, 'font-medium')} {...props} />
    ),
    //  HTML `ref` attribute conflicts with `forwardRef`
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    pre: ({ ref: _ref, className, ...props }) => (
      <CodeBlock
        {...props}
        className={cn(
          className,
          'bg-fd-foreground/95 dark:bg-fd-secondary/50 text-background dark:text-foreground *:dark relative'
        )}>
        <Pre>{props.children}</Pre>
      </CodeBlock>
    ),
    h3: ({ className, ...props }) => (
      <h3 className={cn(className, 'mt-10 mb-6 scroll-mt-20 font-medium')} {...props} />
    ),
    ...components,
  };
}
