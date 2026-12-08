import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

export type DemoCategory =
  | 'form'
  | 'layout'
  | 'overlay'
  | 'feedback'
  | 'messaging'
  | 'atlas'

export type DemoItem = {
  id: string
  name: string
  category: DemoCategory
  sourcePath: string
  description: string
  render: () => ReactNode
  wide?: boolean
}

export function ComponentDemoCard({ item }: { item: DemoItem }) {
  return (
    <Card
      className={cn(
        'flex h-full flex-col',
        item.wide ? 'md:col-span-2' : undefined,
      )}
      id={`demo-${item.id}`}
    >
      <CardHeader className="border-b pb-3">
        <CardAction>
          <Badge variant="outline">{item.sourcePath}</Badge>
        </CardAction>
        <CardTitle className="font-heading text-base">{item.name}</CardTitle>
        <CardDescription>{item.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-center gap-3 pt-4">
        {item.render()}
      </CardContent>
    </Card>
  )
}
