<script lang="ts">
  import { Checkbox } from '../src/lib/components/ui/checkbox/index.js';
  import { DatePicker } from '../src/lib/components/ui/date-picker/index.js';
  import { Input } from '../src/lib/components/ui/input/index.js';
  import * as InputGroup from '../src/lib/components/ui/input-group/index.js';
  import * as NativeSelect from '../src/lib/components/ui/native-select/index.js';
  import * as Select from '../src/lib/components/ui/select/index.js';
  import { Switch } from '../src/lib/components/ui/switch/index.js';
  import { Textarea } from '../src/lib/components/ui/textarea/index.js';

  const invalid = { 'aria-invalid': 'true' } as const;
</script>

<Input
  aria-label="Input"
  {...invalid}
/>
<Textarea
  aria-label="Textarea"
  {...invalid}
/>
<InputGroup.Root>
  <InputGroup.Input
    aria-label="Input group"
    {...invalid}
  />
</InputGroup.Root>
<NativeSelect.Root
  aria-label="Native select"
  {...invalid}
>
  <NativeSelect.Option>Daisy</NativeSelect.Option>
</NativeSelect.Root>
<Select.Root type="single">
  <Select.Trigger
    aria-label="Select"
    {...invalid}
  >
    Daisy
  </Select.Trigger>
</Select.Root>
<Checkbox
  aria-label="Checkbox"
  {...invalid}
/>
<Switch
  aria-label="Switch"
  {...invalid}
/>
<DatePicker
  aria-label="Date"
  {...invalid}
/>
