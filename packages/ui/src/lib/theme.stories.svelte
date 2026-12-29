<script
  module
  lang="ts"
>
  import preview from '../../.storybook/preview.js';

  const { Story } = preview.meta({ title: 'Foundations/Theme' });

  // Tailwind reads the class names from this file, so they are written in full.
  const groups = [
    {
      title: 'Surfaces',
      swatches: [
        ['background', 'bg-background text-foreground'],
        ['card', 'bg-card text-card-foreground'],
        ['popover', 'bg-popover text-popover-foreground'],
        ['muted', 'bg-muted text-muted-foreground'],
        ['accent', 'bg-accent text-accent-foreground'],
      ],
    },
    {
      title: 'Actions and brand',
      swatches: [
        ['primary', 'bg-primary text-primary-foreground'],
        ['secondary', 'bg-secondary text-secondary-foreground'],
        ['destructive', 'bg-destructive text-destructive-foreground'],
        ['brand', 'bg-brand text-brand-foreground'],
      ],
    },
    {
      title: 'States',
      swatches: [
        ['success', 'bg-success text-success-foreground'],
        ['warning', 'bg-warning text-warning-foreground'],
        ['info', 'bg-info text-info-foreground'],
      ],
    },
    {
      title: 'Sidebar',
      swatches: [
        ['sidebar', 'bg-sidebar text-sidebar-foreground'],
        ['sidebar-primary', 'bg-sidebar-primary text-sidebar-primary-foreground'],
        ['sidebar-accent', 'bg-sidebar-accent text-sidebar-accent-foreground'],
      ],
    },
  ];

  const borders = [
    ['border', 'border-border'],
    ['input', 'border-input'],
    ['ring', 'border-ring'],
    ['primary-border', 'border-primary-border'],
    ['secondary-border', 'border-secondary-border'],
    ['destructive-border', 'border-destructive-border'],
    ['sidebar-border', 'border-sidebar-border'],
    ['sidebar-ring', 'border-sidebar-ring'],
  ];

  const charts = [
    ['chart-1', 'bg-chart-1'],
    ['chart-2', 'bg-chart-2'],
    ['chart-3', 'bg-chart-3'],
    ['chart-4', 'bg-chart-4'],
    ['chart-5', 'bg-chart-5'],
  ];

  const texts = [
    {
      title: 'Headings: font-heading',
      sample: 'Reconnaître les plantes sauvages',
      styles: [
        ['heading/h1', '36/40', 'text-heading-h1'],
        ['heading/h2', '30/36', 'text-heading-h2'],
        ['heading/h3', '24/32', 'text-heading-h3'],
        ['heading/h4', '20/28', 'text-heading-h4'],
        ['heading/h5', '18/28', 'text-heading-h5'],
      ],
    },
    {
      title: 'Text: font-sans',
      sample: 'La pâquerette fleurit presque toute l’année dans les pelouses.',
      styles: [
        ['body/lg', '18/28', 'text-body-lg'],
        ['body/base', '16/24', 'text-body-base'],
        ['body/sm', '14/20', 'text-body-sm'],
        ['body/xs', '12/16', 'text-body-xs'],
      ],
    },
    {
      title: 'Buttons and labels: font-sans',
      sample: 'Commencer le quiz',
      styles: [
        ['label/base', '16/24', 'text-label-base'],
        ['label/sm', '14/20', 'text-label-sm'],
        ['label/xs', '12/16', 'text-label-xs'],
      ],
    },
    {
      title: 'Scientific names: font-sans',
      sample: 'Bellis perennis L.',
      styles: [
        ['scientific-name/lg', '18/28', 'text-scientific-name-lg'],
        ['scientific-name/base', '16/24', 'text-scientific-name-base'],
        ['scientific-name/sm', '14/20', 'text-scientific-name-sm'],
      ],
    },
    {
      title: 'Code: font-mono',
      sample: 'npm run verify',
      styles: [
        ['code/sm', '14/24', 'text-code-sm'],
        ['code/xs', '12/20', 'text-code-xs'],
      ],
    },
  ];

  const radii = [
    ['radius-sm', '6 px', 'rounded-sm'],
    ['radius-md', '8 px', 'rounded-md'],
    ['radius-lg', '10 px', 'rounded-lg'],
    ['radius-xl', '14 px', 'rounded-xl'],
    ['radius-2xl', '18 px', 'rounded-2xl'],
    ['radius-3xl', '22 px', 'rounded-3xl'],
    ['radius-4xl', '26 px', 'rounded-4xl'],
  ];
</script>

<Story name="Colours">
  {#snippet template()}
    <div class="flex max-w-2xl flex-col gap-10">
      <h1 class="text-heading-h2">Colours</h1>
      {#each groups as { title, swatches } (title)}
        <section class="flex flex-col gap-3">
          <h2 class="text-label-sm text-muted-foreground">{title}</h2>
          <div class="grid auto-cols-fr grid-flow-col gap-3">
            {#each swatches as [name, className] (name)}
              <div class={['flex flex-col gap-3 rounded-lg border p-3', className]}>
                <span class="text-heading-h4">Aa</span>
                <span class="text-body-xs">{name}</span>
              </div>
            {/each}
          </div>
        </section>
      {/each}
      <section class="flex flex-col gap-3">
        <h2 class="text-label-sm text-muted-foreground">Borders and charts</h2>
        <div class="grid grid-cols-3 gap-3">
          {#each borders as [name, className] (name)}
            <div class={['text-body-xs rounded-lg border-2 p-3', className]}>{name}</div>
          {/each}
        </div>
        <div class="grid grid-cols-5 gap-3">
          {#each charts as [name, className] (name)}
            <div class="text-body-xs flex flex-col gap-2">
              <span class={['h-8 rounded-sm', className]}></span>
              {name}
            </div>
          {/each}
        </div>
      </section>
    </div>
  {/snippet}
</Story>

<Story name="Typography and radius">
  {#snippet template()}
    <div class="flex max-w-6xl flex-col gap-10">
      <h1 class="text-heading-h2">Typography and radius</h1>
      <div class="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        {#each texts as { title, sample, styles } (title)}
          <section class="flex flex-col gap-3">
            <h2 class="text-label-sm text-muted-foreground">{title}</h2>
            {#each styles as [name, size, className] (name)}
              <div class="grid grid-cols-[12rem_1fr] items-center gap-4">
                <span class="text-body-xs text-muted-foreground">{name} {size}</span>
                <span class={className}>{sample}</span>
              </div>
            {/each}
          </section>
        {/each}
      </div>
      <section class="flex flex-col gap-3">
        <h2 class="text-label-sm text-muted-foreground">Radius</h2>
        <div class="grid grid-cols-7 gap-4">
          {#each radii as [name, size, className] (name)}
            <div class="text-body-xs flex flex-col gap-2">
              <span class={['border-input bg-card h-20 border', className]}></span>
              <span>{name}</span>
              <span class="text-muted-foreground">{size}</span>
            </div>
          {/each}
        </div>
      </section>
    </div>
  {/snippet}
</Story>
