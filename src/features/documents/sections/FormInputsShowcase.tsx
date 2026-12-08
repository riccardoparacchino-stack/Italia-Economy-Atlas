import { useState } from 'react'
import {
  CalendarBlank,
  MagnifyingGlass,
  PaperPlaneTilt,
  Plus,
  TextB,
  TextItalic,
  TextUnderline,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from '@/components/ui/button-group'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { Label } from '@/components/ui/label'
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '@/components/ui/native-select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Toggle } from '@/components/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { DemoItem } from '../ComponentDemoCard'

const nutsRegions = [
  'ITC4 · Lombardia',
  'ITH1 · Bolzano/Bozen',
  'ITH2 · Trento',
  'ITH3 · Veneto',
  'ITI4 · Lazio',
  'ITF3 · Campania',
]

function ButtonDemo() {
  const [clicks, setClicks] = useState(0)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setClicks((c) => c + 1)}>
          <Plus aria-hidden="true" />
          Primario ({clicks})
        </Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Clic registrati: {clicks}
      </p>
    </div>
  )
}

function ButtonGroupDemo() {
  const [period, setPeriod] = useState<'annuale' | 'trimestrale'>('annuale')
  return (
    <div className="space-y-2">
      <ButtonGroup>
        <ButtonGroupText>Frequenza</ButtonGroupText>
        <ButtonGroupSeparator />
        <Button
          onClick={() => setPeriod('annuale')}
          variant={period === 'annuale' ? 'default' : 'outline'}
        >
          Annuale
        </Button>
        <Button
          onClick={() => setPeriod('trimestrale')}
          variant={period === 'trimestrale' ? 'default' : 'outline'}
        >
          Trimestrale
        </Button>
      </ButtonGroup>
      <p className="text-xs text-muted-foreground">
        Selezione attiva: {period}
      </p>
    </div>
  )
}

function InputDemo() {
  const [query, setQuery] = useState('ITC4')
  const isInvalid = query.trim().length > 0 && query.trim().length < 2
  return (
    <div className="space-y-2">
      <Input
        aria-invalid={isInvalid}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Codice NUTS (es. ITC4)"
        value={query}
      />
      <p className="text-xs text-muted-foreground">
        {isInvalid
          ? 'Inserisci almeno 2 caratteri'
          : `Valore corrente: ${query || 'vuoto'}`}
      </p>
    </div>
  )
}

function InputGroupDemo() {
  const [filter, setFilter] = useState('')
  const [submitted, setSubmitted] = useState<string | null>(null)
  return (
    <div className="space-y-2">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <MagnifyingGlass aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Cerca indicatore..."
          value={filter}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>{filter.length}</InputGroupText>
          <InputGroupButton
            aria-label="Invia ricerca"
            onClick={() => setSubmitted(filter || 'tutti')}
            size="icon-xs"
            variant="ghost"
          >
            <PaperPlaneTilt aria-hidden="true" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {submitted ? (
        <p className="text-xs text-muted-foreground">
          Ricerca eseguita per: {submitted}
        </p>
      ) : null}
    </div>
  )
}

function InputOTPDemo() {
  const [otp, setOtp] = useState('2025')
  return (
    <div className="space-y-2">
      <InputOTP maxLength={6} onChange={setOtp} value={otp}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p className="text-xs text-muted-foreground">
        Codice inserito: <span className="tabular-nums">{otp || '—'}</span>
      </p>
    </div>
  )
}

function TextareaDemo() {
  const [notes, setNotes] = useState('Nota metodologica: nessun dato interpolato.')
  return (
    <div className="space-y-2">
      <Textarea
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Scrivi una nota..."
        rows={3}
        value={notes}
      />
      <p className="text-xs text-muted-foreground">
        Caratteri: {notes.length}
      </p>
    </div>
  )
}

function LabelDemo() {
  const [value, setValue] = useState('Italia')
  return (
    <div className="space-y-2">
      <Label htmlFor="demo-label-input">Territorio di riferimento</Label>
      <Input
        id="demo-label-input"
        onChange={(e) => setValue(e.target.value)}
        value={value}
      />
    </div>
  )
}

function FieldDemo() {
  const [threshold, setThreshold] = useState('5')
  const numeric = Number(threshold)
  const invalid = !Number.isFinite(numeric) || numeric <= 0
  return (
    <FieldSet>
      <FieldLegend variant="label">Parametri confronto</FieldLegend>
      <FieldGroup>
        <Field data-invalid={invalid}>
          <FieldLabel htmlFor="demo-field-threshold">
            Soglia tolleranza (%)
          </FieldLabel>
          <FieldContent>
            <Input
              aria-invalid={invalid}
              id="demo-field-threshold"
              onChange={(e) => setThreshold(e.target.value)}
              type="number"
              value={threshold}
            />
            <FieldDescription>
              Fascia attorno alla media nazionale (default 5%).
            </FieldDescription>
            {invalid ? (
              <FieldError>Inserisci un numero positivo.</FieldError>
            ) : null}
          </FieldContent>
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}

function CheckboxDemo() {
  const [items, setItems] = useState({
    employment: true,
    education: true,
    internet: false,
  })
  return (
    <div className="space-y-2.5">
      {(
        [
          ['employment', 'Occupazione 15–64'],
          ['education', 'Istruzione 25–64'],
          ['internet', 'Accesso internet famiglie'],
        ] as const
      ).map(([key, label]) => (
        <label className="flex cursor-pointer items-center gap-2 text-sm" key={key}>
          <Checkbox
            checked={items[key]}
            onCheckedChange={(checked) =>
              setItems((prev) => ({ ...prev, [key]: Boolean(checked) }))
            }
          />
          <span>{label}</span>
        </label>
      ))}
    </div>
  )
}

function RadioGroupDemo() {
  const [unit, setUnit] = useState('eur_hab')
  return (
    <div className="space-y-2">
      <RadioGroup onValueChange={(v) => v && setUnit(v)} value={unit}>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <RadioGroupItem value="eur_hab" />
          <span>Euro per abitante (EUR_HAB)</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <RadioGroupItem value="index_2015" />
          <span>Indice 2015 = 100</span>
        </label>
      </RadioGroup>
      <p className="text-xs text-muted-foreground">Unità scelta: {unit}</p>
    </div>
  )
}

function SwitchDemo() {
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [compact, setCompact] = useState(false)
  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer items-center justify-between gap-2 text-sm">
        <span>Mostra valori mancanti espliciti</span>
        <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
      </label>
      <label className="flex cursor-pointer items-center justify-between gap-2 text-sm">
        <span>Modalità compatta (sm)</span>
        <Switch
          checked={compact}
          onCheckedChange={setCompact}
          size="sm"
        />
      </label>
    </div>
  )
}

function SliderDemo() {
  const [range, setRange] = useState([2015, 2024])
  return (
    <div className="space-y-3">
      <Slider
        max={2025}
        min={2000}
        onValueChange={(value) => {
          if (Array.isArray(value)) setRange(value)
        }}
        step={1}
        value={range}
      />
      <p className="text-xs tabular-nums text-muted-foreground">
        Intervallo selezionato: {range[0]} – {range[1]}
      </p>
    </div>
  )
}

function SelectDemo() {
  const [indicator, setIndicator] = useState('gdp')
  return (
    <div className="space-y-2">
      <Select
        onValueChange={(v) => v && setIndicator(v)}
        value={indicator}
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Contabilità territoriale</SelectLabel>
            <SelectItem value="gdp">PIL pro capite (Eurostat)</SelectItem>
            <SelectItem value="hhinc">Reddito disponibile netto</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Mercato del lavoro</SelectLabel>
            <SelectItem value="emp">Occupazione 15–64</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">Codice: {indicator}</p>
    </div>
  )
}

function NativeSelectDemo() {
  const [edition, setEdition] = useState('nuts-2024')
  return (
    <div className="space-y-2">
      <NativeSelect
        className="w-full"
        onChange={(e) => setEdition(e.target.value)}
        value={edition}
      >
        <NativeSelectOptGroup label="Classificazioni ufficiali">
          <NativeSelectOption value="nuts-2024">NUTS 2024</NativeSelectOption>
          <NativeSelectOption value="nuts-2021">NUTS 2021</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
      <p className="text-xs text-muted-foreground">Edizione: {edition}</p>
    </div>
  )
}

function ComboboxDemo() {
  const [selected, setSelected] = useState<string | null>(nutsRegions[0])
  return (
    <div className="space-y-2">
      <Combobox
        items={nutsRegions}
        onValueChange={(value) => setSelected(value)}
        value={selected}
      >
        <ComboboxInput placeholder="Scegli una regione NUTS 2..." showClear />
        <ComboboxContent>
          <ComboboxEmpty>Nessuna regione trovata.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <p className="text-xs text-muted-foreground">
        Selezionata: {selected ?? 'nessuna'}
      </p>
    </div>
  )
}

function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 8))
  return (
    <div className="flex flex-col items-start gap-2">
      <Calendar
        className="rounded-xl border border-border"
        mode="single"
        onSelect={setDate}
        selected={date}
      />
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <CalendarBlank aria-hidden="true" className="size-3.5" />
        Data: {date ? date.toLocaleDateString('it-IT') : 'nessuna'}
      </p>
    </div>
  )
}

function ToggleDemo() {
  const [pressed, setPressed] = useState(true)
  return (
    <div className="flex items-center gap-3">
      <Toggle
        aria-label="Grassetto"
        onPressedChange={setPressed}
        pressed={pressed}
        variant="outline"
      >
        <TextB aria-hidden="true" />
        Attivo
      </Toggle>
      <span className="text-xs text-muted-foreground">
        Stato: {pressed ? 'ON' : 'OFF'}
      </span>
    </div>
  )
}

function ToggleGroupDemo() {
  const [formats, setFormats] = useState<string[]>(['bold'])
  return (
    <div className="space-y-2">
      <ToggleGroup
        multiple
        onValueChange={setFormats}
        spacing={0}
        value={formats}
        variant="outline"
      >
        <ToggleGroupItem aria-label="Grassetto" value="bold">
          <TextB aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="Corsivo" value="italic">
          <TextItalic aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem aria-label="Sottolineato" value="underline">
          <TextUnderline aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
      <p className="text-xs text-muted-foreground">
        Attivi: {formats.length ? formats.join(', ') : 'nessuno'}
      </p>
    </div>
  )
}

export const formInputDemos: DemoItem[] = [
  {
    id: 'button',
    name: 'Button',
    category: 'form',
    sourcePath: 'ui/button.tsx',
    description: 'Pulsante con varianti e contatore clic interattivo.',
    render: () => <ButtonDemo />,
  },
  {
    id: 'button-group',
    name: 'ButtonGroup',
    category: 'form',
    sourcePath: 'ui/button-group.tsx',
    description: 'Gruppo di pulsanti con separatore ed etichetta di gruppo.',
    render: () => <ButtonGroupDemo />,
  },
  {
    id: 'input',
    name: 'Input',
    category: 'form',
    sourcePath: 'ui/input.tsx',
    description: 'Campo testuale con stato di validazione reattivo.',
    render: () => <InputDemo />,
  },
  {
    id: 'input-group',
    name: 'InputGroup',
    category: 'form',
    sourcePath: 'ui/input-group.tsx',
    description: 'Input composto con icone, contatore e pulsante azione.',
    render: () => <InputGroupDemo />,
  },
  {
    id: 'input-otp',
    name: 'InputOTP',
    category: 'form',
    sourcePath: 'ui/input-otp.tsx',
    description: 'Inserimento a slot separati per codici numerici.',
    render: () => <InputOTPDemo />,
  },
  {
    id: 'textarea',
    name: 'Textarea',
    category: 'form',
    sourcePath: 'ui/textarea.tsx',
    description: 'Area di testo multilinea con conteggio caratteri.',
    render: () => <TextareaDemo />,
  },
  {
    id: 'label',
    name: 'Label',
    category: 'form',
    sourcePath: 'ui/label.tsx',
    description: 'Etichetta associata semanticamente al controllo.',
    render: () => <LabelDemo />,
  },
  {
    id: 'field',
    name: 'Field',
    category: 'form',
    sourcePath: 'ui/field.tsx',
    description: 'Composizione accessibile con fieldset, descrizione ed errore.',
    render: () => <FieldDemo />,
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    category: 'form',
    sourcePath: 'ui/checkbox.tsx',
    description: 'Caselle di selezione multipla.',
    render: () => <CheckboxDemo />,
  },
  {
    id: 'radio-group',
    name: 'RadioGroup',
    category: 'form',
    sourcePath: 'ui/radio-group.tsx',
    description: 'Gruppo di scelta esclusiva.',
    render: () => <RadioGroupDemo />,
  },
  {
    id: 'switch',
    name: 'Switch',
    category: 'form',
    sourcePath: 'ui/switch.tsx',
    description: 'Interruttore booleano in formato standard e compatto.',
    render: () => <SwitchDemo />,
  },
  {
    id: 'slider',
    name: 'Slider',
    category: 'form',
    sourcePath: 'ui/slider.tsx',
    description: 'Cursore singolo o a doppio estremo per intervalli numerici.',
    render: () => <SliderDemo />,
  },
  {
    id: 'select',
    name: 'Select',
    category: 'form',
    sourcePath: 'ui/select.tsx',
    description: 'Menu a tendina Base UI con gruppi e separatori.',
    render: () => <SelectDemo />,
  },
  {
    id: 'native-select',
    name: 'NativeSelect',
    category: 'form',
    sourcePath: 'ui/native-select.tsx',
    description: 'Select HTML nativa stilizzata con optgroup.',
    render: () => <NativeSelectDemo />,
  },
  {
    id: 'combobox',
    name: 'Combobox',
    category: 'form',
    sourcePath: 'ui/combobox.tsx',
    description: 'Campo ricercabile con filtro live e clear.',
    render: () => <ComboboxDemo />,
  },
  {
    id: 'calendar',
    name: 'Calendar',
    category: 'form',
    sourcePath: 'ui/calendar.tsx',
    description: 'Selettore di data basato su react-day-picker.',
    render: () => <CalendarDemo />,
  },
  {
    id: 'toggle',
    name: 'Toggle',
    category: 'form',
    sourcePath: 'ui/toggle.tsx',
    description: 'Pulsante bistabile singolo.',
    render: () => <ToggleDemo />,
  },
  {
    id: 'toggle-group',
    name: 'ToggleGroup',
    category: 'form',
    sourcePath: 'ui/toggle-group.tsx',
    description: 'Gruppo di toggle singoli o multipli.',
    render: () => <ToggleGroupDemo />,
  },
]
