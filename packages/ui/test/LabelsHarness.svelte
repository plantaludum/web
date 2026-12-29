<script lang="ts">
  import { DatePicker } from '../src/lib/components/ui/date-picker/index.js';
  import { Spinner } from '../src/lib/components/ui/spinner/index.js';
  import { LabelsProvider, type Labels } from '../src/lib/labels/index.js';

  let { labels, locale }: { labels: Labels; locale: string } = $props();
</script>

<LabelsProvider
  {labels}
  {locale}
>
  <Spinner />
  <DatePicker />
</LabelsProvider>
