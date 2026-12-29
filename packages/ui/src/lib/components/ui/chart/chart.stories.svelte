<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { scaleBand, scaleUtc } from 'd3-scale';
  import { curveLinearClosed, curveNatural } from 'd3-shape';
  import { ArcChart, AreaChart, BarChart, LineChart, PieChart } from 'layerchart';
  import * as Chart from './index.js';
  import type { Snippet } from 'svelte';

  const months = [
    { date: new Date('2026-01-01'), month: 'January', seen: 186, found: 80 },
    { date: new Date('2026-02-01'), month: 'February', seen: 305, found: 200 },
    { date: new Date('2026-03-01'), month: 'March', seen: 237, found: 120 },
    { date: new Date('2026-04-01'), month: 'April', seen: 73, found: 190 },
    { date: new Date('2026-05-01'), month: 'May', seen: 209, found: 130 },
    { date: new Date('2026-06-01'), month: 'June', seen: 214, found: 140 },
  ];
  const config = {
    seen: { label: 'Seen', color: 'var(--chart-1)' },
    found: { label: 'Found', color: 'var(--chart-2)' },
  } satisfies Chart.ChartConfig;
  const series = [
    { key: 'seen', label: 'Seen', color: config.seen.color },
    { key: 'found', label: 'Found', color: config.found.color },
  ];

  const families = [
    { family: 'daisies', plants: 275, color: 'var(--color-daisies)' },
    { family: 'grasses', plants: 200, color: 'var(--color-grasses)' },
    { family: 'orchids', plants: 187, color: 'var(--color-orchids)' },
    { family: 'roses', plants: 173, color: 'var(--color-roses)' },
    { family: 'others', plants: 90, color: 'var(--color-others)' },
  ];
  const familyConfig = {
    plants: { label: 'Plants' },
    daisies: { label: 'Daisies', color: 'var(--chart-1)' },
    grasses: { label: 'Grasses', color: 'var(--chart-2)' },
    orchids: { label: 'Orchids', color: 'var(--chart-3)' },
    roses: { label: 'Roses', color: 'var(--chart-4)' },
    others: { label: 'Others', color: 'var(--chart-5)' },
  } satisfies Chart.ChartConfig;

  const month = (date: Date) => date.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' });
  const byMonth = {
    name: 'Plants by month',
    heads: ['Month', 'Seen', 'Found'],
    rows: months.map(({ month, seen, found }) => [month, seen, found]),
  };
  const byFamily = {
    name: 'Plants by family',
    heads: ['Family', 'Plants'],
    rows: families.map(({ family, plants }) => [family, plants]),
  };

  const { Story } = preview.meta({ title: 'Display/Chart', component: Chart.Container });
</script>

<!-- A chart is a drawing: the same values in a table are what a screen reader reads. -->
{#snippet figure(data: { name: string; heads: string[]; rows: (string | number)[][] }, chart: Snippet)}
  <figure
    class="max-w-md"
    aria-label={data.name}
  >
    {@render chart()}
    <table class="sr-only">
      <caption>{data.name}</caption>
      <thead>
        <tr>
          {#each data.heads as head (head)}<th scope="col">{head}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each data.rows as [name, ...values] (name)}
          <tr>
            <th scope="row">{name}</th>{#each values as value, index (index)}<td>{value}</td>{/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </figure>
{/snippet}

<Story
  name="Area, with a legend"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('figure', { name: 'Plants by month' })).toBeVisible();
    await expect(canvas.getByRole('table', { name: 'Plants by month' })).toHaveTextContent('February');
    await expect(canvas.getByRole('button', { name: 'Seen' })).toBeVisible();
  }}
>
  {#snippet template()}
    {#snippet chart()}
      <Chart.Container {config}>
        <AreaChart
          legend
          data={months}
          x="date"
          xScale={scaleUtc()}
          yPadding={[0, 25]}
          {series}
          seriesLayout="stack"
          props={{
            area: { curve: curveNatural, fillOpacity: 0.4, line: { class: 'stroke-1' } },
            xAxis: { format: month },
            yAxis: { format: () => '' },
          }}
        >
          {#snippet tooltip()}<Chart.Tooltip
              labelFormatter={month}
              indicator="line"
            />{/snippet}
        </AreaChart>
      </Chart.Container>
    {/snippet}
    {@render figure(byMonth, chart)}
  {/snippet}
</Story>

<Story
  name="Bar, with its tooltip"
  play={async ({ canvasElement, userEvent }) => {
    const bands = await waitFor(() => {
      const found = canvasElement.querySelectorAll('.lc-tooltip-rect');
      if (found.length !== months.length) throw new Error('The chart is not drawn yet');
      return found;
    });
    await userEvent.hover(bands[1]!);
    const tooltip = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('.lc-tooltip-root');
      if (!found) throw new Error('The tooltip is not shown yet');
      return found;
    });
    await expect(tooltip).toHaveTextContent(/February.*Seen.*305.*Found.*200/);
  }}
>
  {#snippet template()}
    {#snippet chart()}
      <Chart.Container {config}>
        <BarChart
          data={months}
          x="month"
          xScale={scaleBand().padding(0.25)}
          x1Scale={scaleBand().paddingInner(0.2)}
          axis="x"
          {series}
          seriesLayout="group"
          rule={false}
          props={{
            bars: { stroke: 'none', strokeWidth: 0, rounded: 'all' },
            highlight: { area: { fill: 'none' } },
            xAxis: { format: (name: string) => name.slice(0, 3) },
          }}
        >
          {#snippet tooltip()}<Chart.Tooltip indicator="dashed" />{/snippet}
        </BarChart>
      </Chart.Container>
    {/snippet}
    {@render figure(byMonth, chart)}
  {/snippet}
</Story>

<Story name="Line">
  {#snippet template()}
    {#snippet chart()}
      <Chart.Container {config}>
        <LineChart
          data={months}
          x="date"
          xScale={scaleUtc()}
          axis="x"
          {series}
          props={{
            spline: { curve: curveNatural, strokeWidth: 2 },
            xAxis: { format: month },
            highlight: { points: { r: 4 } },
          }}
        >
          {#snippet tooltip()}<Chart.Tooltip
              hideLabel
              hideIndicator
            />{/snippet}
        </LineChart>
      </Chart.Container>
    {/snippet}
    {@render figure(byMonth, chart)}
  {/snippet}
</Story>

<Story name="Pie">
  {#snippet template()}
    {#snippet chart()}
      <Chart.Container
        config={familyConfig}
        class="mx-auto aspect-square max-h-64"
      >
        <PieChart
          legend
          data={families}
          key="family"
          value="plants"
          label={({ family }: (typeof families)[number]) => familyConfig[family as 'daisies'].label}
          cRange={families.map(({ color }) => color)}
        >
          {#snippet tooltip()}<Chart.Tooltip hideLabel />{/snippet}
        </PieChart>
      </Chart.Container>
    {/snippet}
    {@render figure(byFamily, chart)}
  {/snippet}
</Story>

<Story name="Radar">
  {#snippet template()}
    {#snippet chart()}
      <Chart.Container
        {config}
        class="mx-auto aspect-square max-h-64"
      >
        <LineChart
          data={months}
          series={series.slice(0, 1)}
          radial
          x="month"
          xScale={scaleBand()}
          padding={12}
          props={{
            spline: { curve: curveLinearClosed, fill: 'var(--color-seen)', fillOpacity: 0.6, stroke: '0' },
            xAxis: { tickLength: 0 },
            yAxis: { format: () => '' },
            grid: { radialY: 'linear' },
            tooltip: { context: { mode: 'voronoi' } },
            highlight: { lines: false },
          }}
        >
          {#snippet tooltip()}<Chart.Tooltip />{/snippet}
        </LineChart>
      </Chart.Container>
    {/snippet}
    {@render figure(byMonth, chart)}
  {/snippet}
</Story>

<Story name="Radial">
  {#snippet template()}
    {#snippet chart()}
      <Chart.Container
        config={familyConfig}
        class="mx-auto aspect-square max-h-64"
      >
        <ArcChart
          label="family"
          value="plants"
          outerRadius={-17}
          innerRadius={-12.5}
          padding={20}
          range={[90, -270]}
          maxValue={275}
          series={families.map((data) => ({ key: data.family, color: data.color, data: [data] }))}
          props={{ arc: { track: { fill: 'var(--muted)' } } }}
        >
          {#snippet tooltip()}<Chart.Tooltip
              hideLabel
              nameKey="family"
            />{/snippet}
        </ArcChart>
      </Chart.Container>
    {/snippet}
    {@render figure(byFamily, chart)}
  {/snippet}
</Story>
