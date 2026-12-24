import type { Components } from 'react-markdown';

/**
 * Shared GFM table renderers for ReactMarkdown so tables wrap safely inside
 * an overflow-x container without breaking popups or chat bubbles.
 */
export const markdownTableComponents: Pick<
    Components,
    'table' | 'thead' | 'tbody' | 'tr' | 'th' | 'td'
> = {
    table: ({ node: _node, ...props }) => (
        <div className="not-prose my-3 w-full max-w-full overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700 custom-scrollbar">
            <table
                className="w-full border-collapse text-left text-xs sm:text-sm"
                {...props}
            />
        </div>
    ),
    thead: ({ node: _node, ...props }) => (
        <thead className="bg-gray-50 dark:bg-gray-900/70" {...props} />
    ),
    tbody: ({ node: _node, ...props }) => (
        <tbody
            className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800/60"
            {...props}
        />
    ),
    tr: ({ node: _node, ...props }) => (
        <tr
            className="hover:bg-gray-50/80 dark:hover:bg-gray-700/30 transition-colors"
            {...props}
        />
    ),
    th: ({ node: _node, ...props }) => (
        <th
            className="px-3 py-2 font-semibold text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700 whitespace-nowrap"
            {...props}
        />
    ),
    td: ({ node: _node, ...props }) => (
        <td
            className="px-3 py-2 align-top text-gray-700 dark:text-gray-300 break-words min-w-[100px]"
            {...props}
        />
    ),
};

/**
 * Checks whether a HAST `<pre>` node directly wraps a `<code className="language-...">` block.
 */
export function hasCodeLanguageClass(node: unknown): boolean {
    const preNode = node as {
        children?: Array<{ properties?: { className?: unknown } }>;
    } | undefined;
    const classNames = preNode?.children?.[0]?.properties?.className;
    return (
        Array.isArray(classNames) &&
        classNames.some((cls) => String(cls).startsWith('language-'))
    );
}
