import { Head } from '@inertiajs/react';
import {
    Check,
    CircleAlert,
    CircleCheck,
    Info,
    Palette,
    Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { Separator } from '@/components/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Surface } from '@/components/ui/surface';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const selectOptions = [
    {
        value: 'pt-PT',
        label: 'Português (Portugal)',
        keywords: 'portuguese portugal',
    },
    {
        value: 'en-GB',
        label: 'English (United Kingdom)',
        keywords: 'english uk',
    },
    { value: 'es-ES', label: 'Español (España)', keywords: 'spanish spain' },
];

function DemoSection({
    id,
    title,
    description,
    children,
}: {
    id: string;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <section id={id} className="scroll-mt-6 space-y-3">
            <div>
                <h2 className="text-base font-semibold text-foreground">
                    {title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            </div>
            {children}
        </section>
    );
}

function TokenSwatch({
    name,
    variable,
    className,
}: {
    name: string;
    variable: string;
    className: string;
}) {
    return (
        <div className="flex min-w-0 items-center gap-3">
            <span
                className={`size-10 shrink-0 rounded-lg border border-border ${className}`}
            />
            <span className="min-w-0">
                <span className="block text-sm font-medium">{name}</span>
                <span className="block truncate font-mono text-xs text-muted-foreground">
                    {variable}
                </span>
            </span>
        </div>
    );
}

export default function DesignSystemLab() {
    const [tab, setTab] = useState('components');
    const [language, setLanguage] = useState('pt-PT');
    const [checked, setChecked] = useState(true);
    const [showSecondary, setShowSecondary] = useState(false);
    const [inputValue, setInputValue] = useState('Exemplo de texto');

    return (
        <>
            <Head title="Laboratório visual — Design System" />
            <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6 pb-28 sm:px-6 lg:py-8">
                <header className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                        <Palette className="size-4" aria-hidden="true" />
                        Ambiente de desenvolvimento
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                                Laboratório visual
                            </h1>
                            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                                Referência interativa dos tokens, componentes e
                                estados partilhados do Orbe. Os exemplos abaixo
                                utilizam os componentes reais da aplicação.
                            </p>
                        </div>
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-positive/30 bg-positive-surface px-3 py-1.5 text-xs font-medium text-positive">
                            <span className="size-1.5 rounded-full bg-positive" />
                            Apenas desenvolvimento
                        </span>
                    </div>
                </header>

                <Surface
                    variant="muted"
                    padding="sm"
                    className="flex items-start gap-3"
                >
                    <Info
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <p className="text-sm text-muted-foreground">
                        Esta rota só é registada quando a aplicação está no
                        ambiente Laravel{' '}
                        <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
                            local
                        </code>
                        e exige autenticação. Não disponibilizar em produção.
                    </p>
                </Surface>

                <Tabs value={tab} onValueChange={setTab}>
                    <TabsList className="w-full sm:w-auto">
                        <TabsTrigger value="components">
                            Componentes
                        </TabsTrigger>
                        <TabsTrigger value="tokens">Tokens</TabsTrigger>
                        <TabsTrigger value="states">Estados</TabsTrigger>
                    </TabsList>

                    <TabsContent value="components" className="mt-6 space-y-8">
                        <DemoSection
                            id="buttons"
                            title="Botões"
                            description="Variantes, dimensões, foco e estado desativado."
                        >
                            <Surface className="flex flex-wrap items-center gap-3">
                                <Button
                                    onClick={() =>
                                        toast.success(
                                            'Ação de demonstração executada.',
                                        )
                                    }
                                >
                                    Principal
                                </Button>
                                <Button variant="secondary">Secundário</Button>
                                <Button variant="outline">Contorno</Button>
                                <Button variant="ghost">Fantasma</Button>
                                <Button variant="destructive">
                                    Destrutivo
                                </Button>
                                <Button disabled>Desativado</Button>
                                <Button size="sm">Pequeno</Button>
                                <Button size="lg">Grande</Button>
                            </Surface>
                        </DemoSection>

                        <Separator />

                        <DemoSection
                            id="fields"
                            title="Campos e seletores"
                            description="Rótulos, entrada de texto, Select Radix e seletor pesquisável."
                        >
                            <Surface className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="lab-name">Nome</Label>
                                    <Input
                                        id="lab-name"
                                        value={inputValue}
                                        onChange={(event) =>
                                            setInputValue(event.target.value)
                                        }
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Texto auxiliar para contextualizar o
                                        campo.
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lab-disabled">
                                        Campo desativado
                                    </Label>
                                    <Input
                                        id="lab-disabled"
                                        value="Não editável"
                                        disabled
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Seleção simples</Label>
                                    <Select defaultValue="monthly">
                                        <SelectTrigger aria-label="Periodicidade">
                                            <SelectValue placeholder="Selecionar" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="monthly">
                                                Mensal
                                            </SelectItem>
                                            <SelectItem value="weekly">
                                                Semanal
                                            </SelectItem>
                                            <SelectItem value="yearly">
                                                Anual
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Seleção pesquisável</Label>
                                    <SearchableSelect
                                        value={language}
                                        onValueChange={setLanguage}
                                        options={selectOptions}
                                        aria-label="Idioma"
                                        placeholder="Selecionar idioma"
                                        searchPlaceholder="Pesquisar idioma..."
                                        emptyMessage="Nenhum idioma encontrado."
                                    />
                                </div>
                            </Surface>
                        </DemoSection>

                        <Separator />

                        <DemoSection
                            id="selection"
                            title="Seleção e navegação"
                            description="Checkbox, menu de contexto e tabs acessíveis."
                        >
                            <Surface className="space-y-5">
                                <label className="flex min-h-11 items-center gap-3 text-sm">
                                    <Checkbox
                                        checked={checked}
                                        onCheckedChange={(value) =>
                                            setChecked(value === true)
                                        }
                                    />
                                    Ativar opção de demonstração
                                </label>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline">
                                            Abrir menu
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start">
                                        <DropdownMenuLabel>
                                            Preferências de visualização
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuCheckboxItem
                                            checked={showSecondary}
                                            onCheckedChange={setShowSecondary}
                                        >
                                            Mostrar informação adicional
                                        </DropdownMenuCheckboxItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                {showSecondary && (
                                    <p className="text-sm text-muted-foreground">
                                        A opção adicional está ativa.
                                    </p>
                                )}
                            </Surface>
                        </DemoSection>

                        <Separator />

                        <DemoSection
                            id="overlays"
                            title="Sobreposições"
                            description="Dialog e Sheet com foco, fecho e comportamento responsivo."
                        >
                            <Surface className="flex flex-wrap gap-3">
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button variant="outline">
                                            Abrir dialog
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>
                                                Confirmar ação
                                            </DialogTitle>
                                            <DialogDescription>
                                                Este é um exemplo de dialog para
                                                confirmar uma operação.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter>
                                            <Button variant="outline">
                                                Cancelar
                                            </Button>
                                            <Button
                                                onClick={() =>
                                                    toast.success(
                                                        'Confirmação demonstrativa.',
                                                    )
                                                }
                                            >
                                                Confirmar
                                            </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                                <Sheet>
                                    <SheetTrigger asChild>
                                        <Button variant="outline">
                                            Abrir sheet
                                        </Button>
                                    </SheetTrigger>
                                    <SheetContent side="bottom">
                                        <SheetHeader>
                                            <SheetTitle>
                                                Painel inferior
                                            </SheetTitle>
                                            <SheetDescription>
                                                Exemplo de conteúdo num painel
                                                adaptado a dispositivos móveis.
                                            </SheetDescription>
                                        </SheetHeader>
                                        <div className="px-4 pb-4 text-sm text-muted-foreground">
                                            O conteúdo pode incluir formulários,
                                            filtros ou ações secundárias.
                                        </div>
                                    </SheetContent>
                                </Sheet>
                            </Surface>
                        </DemoSection>
                    </TabsContent>

                    <TabsContent value="tokens" className="mt-6 space-y-8">
                        <DemoSection
                            id="colors"
                            title="Cores semânticas"
                            description="Os exemplos usam as variáveis semânticas do tema, não cores isoladas nos componentes."
                        >
                            <Surface className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                <TokenSwatch
                                    name="Fundo"
                                    variable="--background"
                                    className="bg-background"
                                />
                                <TokenSwatch
                                    name="Superfície"
                                    variable="--card"
                                    className="bg-card"
                                />
                                <TokenSwatch
                                    name="Primária"
                                    variable="--primary"
                                    className="bg-primary"
                                />
                                <TokenSwatch
                                    name="Secundária"
                                    variable="--secondary"
                                    className="bg-secondary"
                                />
                                <TokenSwatch
                                    name="Destaque"
                                    variable="--accent"
                                    className="bg-accent"
                                />
                                <TokenSwatch
                                    name="Contorno"
                                    variable="--border"
                                    className="bg-border"
                                />
                            </Surface>
                            <Surface className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="rounded-lg bg-positive-surface p-3 text-positive">
                                    <CircleCheck className="mb-2 size-5" />
                                    <p className="text-sm font-medium">
                                        Sucesso
                                    </p>
                                </div>
                                <div className="rounded-lg bg-negative-surface p-3 text-negative">
                                    <CircleAlert className="mb-2 size-5" />
                                    <p className="text-sm font-medium">Erro</p>
                                </div>
                                <div className="rounded-lg bg-warning-surface p-3 text-warning">
                                    <CircleAlert className="mb-2 size-5" />
                                    <p className="text-sm font-medium">Aviso</p>
                                </div>
                                <div className="rounded-lg bg-information-surface p-3 text-information">
                                    <Info className="mb-2 size-5" />
                                    <p className="text-sm font-medium">
                                        Informação
                                    </p>
                                </div>
                            </Surface>
                        </DemoSection>
                        <Separator />
                        <DemoSection
                            id="typography"
                            title="Tipografia e superfícies"
                            description="Hierarquia tipográfica e níveis de superfície."
                        >
                            <Surface className="space-y-4">
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Texto 2XL / Semibold
                                    </p>
                                    <p className="text-2xl font-semibold tracking-tight">
                                        Título de página
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Texto base / Regular
                                    </p>
                                    <p className="text-base">
                                        Texto de leitura e conteúdo principal.
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Texto SM / Muted
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Descrição complementar e metadados.
                                    </p>
                                </div>
                            </Surface>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <Surface>Default</Surface>
                                <Surface variant="muted">Muted</Surface>
                                <Surface variant="elevated">Elevated</Surface>
                            </div>
                        </DemoSection>
                    </TabsContent>

                    <TabsContent value="states" className="mt-6 space-y-8">
                        <DemoSection
                            id="feedback"
                            title="Feedback"
                            description="Mensagens de estado e notificações de exemplo."
                        >
                            <Surface className="space-y-3">
                                <div className="flex items-start gap-3 rounded-lg bg-positive-surface p-3 text-positive">
                                    <Check className="mt-0.5 size-4 shrink-0" />
                                    <p className="text-sm">
                                        Operação concluída com sucesso.
                                    </p>
                                </div>
                                <div className="flex items-start gap-3 rounded-lg bg-negative-surface p-3 text-negative">
                                    <CircleAlert className="mt-0.5 size-4 shrink-0" />
                                    <p className="text-sm">
                                        Não foi possível concluir a operação.
                                    </p>
                                </div>
                                <div className="flex items-start gap-3 rounded-lg bg-information-surface p-3 text-information">
                                    <Info className="mt-0.5 size-4 shrink-0" />
                                    <p className="text-sm">
                                        Informação adicional para o utilizador.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        onClick={() =>
                                            toast.success(
                                                'Notificação de sucesso.',
                                            )
                                        }
                                    >
                                        Toast sucesso
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            toast.error('Notificação de erro.')
                                        }
                                    >
                                        Toast erro
                                    </Button>
                                </div>
                            </Surface>
                        </DemoSection>
                        <Separator />
                        <DemoSection
                            id="loading"
                            title="Carregamento"
                            description="Spinner e skeleton com suporte a movimento reduzido."
                        >
                            <Surface className="space-y-5">
                                <div className="flex items-center gap-3 text-sm">
                                    <Spinner /> A carregar informação...
                                </div>
                                <div className="flex items-center gap-3">
                                    <Skeleton className="size-10 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-3 w-1/3" />
                                        <Skeleton className="h-3 w-2/3" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-4/5" />
                                    <Skeleton className="h-4 w-3/5" />
                                </div>
                            </Surface>
                        </DemoSection>
                        <Separator />
                        <DemoSection
                            id="empty"
                            title="Estado vazio"
                            description="Exemplo de ausência de conteúdo com orientação clara."
                        >
                            <Surface className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
                                <Sparkles
                                    className="mb-3 size-7 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <h3 className="text-sm font-semibold">
                                    Ainda não existem registos
                                </h3>
                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Quando adicionar o primeiro registo, a
                                    informação será apresentada aqui.
                                </p>
                                <Button
                                    className="mt-4"
                                    onClick={() =>
                                        toast.info('Ação apenas demonstrativa.')
                                    }
                                >
                                    Ação principal
                                </Button>
                            </Surface>
                        </DemoSection>
                    </TabsContent>
                </Tabs>
            </main>
        </>
    );
}
