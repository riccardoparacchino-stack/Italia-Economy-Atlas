import { useState } from 'react'
import { FileCsv, Info, Plus, X } from '@phosphor-icons/react'
import { toast } from 'sonner'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment'
import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
} from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/components/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'
import type { DemoItem } from '../ComponentDemoCard'

function AttachmentDemo() {
  const [state, setState] = useState<'idle' | 'uploading' | 'done' | 'error'>(
    'done',
  )
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {(['idle', 'uploading', 'done', 'error'] as const).map((s) => (
          <Button
            key={s}
            onClick={() => setState(s)}
            size="xs"
            variant={state === s ? 'default' : 'outline'}
          >
            {s}
          </Button>
        ))}
      </div>
      <AttachmentGroup>
        <Attachment state={state}>
          <AttachmentMedia>
            <FileCsv aria-hidden="true" />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>eu-nuts1-income-2023.csv</AttachmentTitle>
            <AttachmentDescription>
              {state === 'error' ? 'Validazione fallita' : '24 KB · Eurostat'}
            </AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              aria-label="Rimuovi allegato"
              onClick={() => toast.info('Azione allegato eseguita')}
            >
              <X aria-hidden="true" />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      </AttachmentGroup>
    </div>
  )
}

function BubbleDemo() {
  const [likes, setLikes] = useState(2)
  return (
    <BubbleGroup>
      <Bubble variant="muted">
        <BubbleContent>
          Controlla la copertura 2024 su `nama_10r_2hhinc` prima di pubblicare.
        </BubbleContent>
      </Bubble>
      <Bubble align="end" variant="default">
        <BubbleContent>
          Verificato: 92/92 macroregioni complete nel 2023.
        </BubbleContent>
        <BubbleReactions>
          <button
            className="rounded-full px-1.5 py-0.5 text-xs hover:bg-background/40"
            onClick={() => setLikes((n) => n + 1)}
            type="button"
          >
            👍 {likes}
          </button>
        </BubbleReactions>
      </Bubble>
    </BubbleGroup>
  )
}

function MessageDemo() {
  return (
    <MessageGroup>
      <Message align="start">
        <MessageAvatar className="size-8 text-xs font-medium">EU</MessageAvatar>
        <MessageContent>
          <MessageHeader>Eurostat Audit · 20:40</MessageHeader>
          <Bubble variant="secondary">
            <BubbleContent>
              Bolzano (`ITH1`) e Trento (`ITH2`) sono presenti come unità
              separate.
            </BubbleContent>
          </Bubble>
          <MessageFooter>Verificato · NUTS 2024</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  )
}

function MessageScrollerDemo() {
  const [messages, setMessages] = useState([
    '1. Caricato snapshot `europe-employment-rate-nuts2.json`.',
    '2. Verificate 256 regioni NUTS 2 senza valori interpolati.',
    '3. Pronti i grafici percentuali 2000–2025.',
    '4. Tabelle accessibili sincronizzate.',
  ])

  return (
    <div className="space-y-2">
      <Button
        onClick={() =>
          setMessages((prev) => [
            ...prev,
            `${prev.length + 1}. Nuovo evento di verifica aggiunto.`,
          ])
        }
        size="xs"
        variant="outline"
      >
        <Plus aria-hidden="true" />
        Aggiungi messaggio
      </Button>
      <div className="h-44 overflow-hidden rounded-xl border border-border p-3">
        <MessageScrollerProvider>
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="gap-2">
                {messages.map((msg, idx) => (
                  <MessageScrollerItem key={idx} scrollAnchor={idx === messages.length - 1}>
                    <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs">
                      {msg}
                    </div>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
    </div>
  )
}

export const messagingDemos: DemoItem[] = [
  {
    id: 'attachment',
    name: 'Attachment',
    category: 'messaging',
    sourcePath: 'ui/attachment.tsx',
    description: 'Scheda allegato con stati idle, uploading, done ed error.',
    render: () => <AttachmentDemo />,
  },
  {
    id: 'bubble',
    name: 'Bubble',
    category: 'messaging',
    sourcePath: 'ui/bubble.tsx',
    description: 'Fumetto conversazionale con varianti e reazioni cliccabili.',
    render: () => <BubbleDemo />,
  },
  {
    id: 'marker',
    name: 'Marker',
    category: 'messaging',
    sourcePath: 'ui/marker.tsx',
    description: 'Separatore o indicatore di stato con icona.',
    render: () => (
      <div className="space-y-3">
        <Marker variant="separator">
          <MarkerContent>Aggiornamento 8 dicembre 2026</MarkerContent>
        </Marker>
        <Marker variant="border">
          <MarkerIcon>
            <Info aria-hidden="true" />
          </MarkerIcon>
          <MarkerContent>
            Fonte primaria verificata senza interpolazioni
          </MarkerContent>
        </Marker>
      </div>
    ),
  },
  {
    id: 'message',
    name: 'Message',
    category: 'messaging',
    sourcePath: 'ui/message.tsx',
    description: 'Struttura completa messaggio con avatar, header e footer.',
    render: () => <MessageDemo />,
  },
  {
    id: 'message-scroller',
    name: 'MessageScroller',
    category: 'messaging',
    sourcePath: 'ui/message-scroller.tsx',
    description: 'Contenitore scorrevole con pulsante rapido verso la fine.',
    render: () => <MessageScrollerDemo />,
  },
]
