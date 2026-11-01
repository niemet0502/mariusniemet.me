import Link from 'next/link'
import Image from 'next/image'
import { MDXRemote, type MDXRemoteProps } from 'next-mdx-remote/rsc'
import { highlight } from 'sugar-high'
import { lang } from 'sugar-high/lang'
import React from 'react'

function CustomLink({ href = '', ...props }: React.ComponentProps<'a'>) {
  if (href.startsWith('/')) {
    return <Link href={href} {...props} />
  }

  if (href.startsWith('#')) {
    return <a href={href} {...props} />
  }

  return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />
}

function RoundedImage(props: React.ComponentProps<typeof Image>) {
  return <Image className="rounded-md" {...props} />
}

function Code({ children, className, ...props }: React.ComponentProps<'code'>) {
  // Fenced blocks get `language-xx`; inline code has no class and stays plain.
  const fence = className?.match(/language-([\w-]+)/)?.[1]
  if (!fence || typeof children !== 'string') {
    return <code className={className} {...props}>{children}</code>
  }

  const html = highlight(children.replace(/\n$/, ''), { lang: lang(fence) ?? 'plaintext' })
  return <code className={className} dangerouslySetInnerHTML={{ __html: html }} {...props} />
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/&/g, '-and-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
}

function textOf(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ''
}

function createHeading(level: 2 | 3 | 4) {
  const Heading = ({ children }: { children?: React.ReactNode }) => {
    const slug = slugify(textOf(children))
    return React.createElement(
      `h${level}`,
      { id: slug },
      <a href={`#${slug}`} className="anchor" aria-hidden tabIndex={-1} />,
      children
    )
  }
  Heading.displayName = `Heading${level}`
  return Heading
}

const components = {
  // The post title is the page's only h1, so `#` in MDX renders as h2.
  h1: createHeading(2),
  h2: createHeading(2),
  h3: createHeading(3),
  h4: createHeading(4),
  Image: RoundedImage,
  a: CustomLink,
  code: Code,
}

export function CustomMDX(props: MDXRemoteProps) {
  return (
    <MDXRemote {...props} components={{ ...components, ...(props.components || {}) }} />
  )
}
