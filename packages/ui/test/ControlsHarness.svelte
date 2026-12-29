<script lang="ts">
  import { Button } from '../src/lib/components/ui/button/index.js';
  import * as ButtonGroup from '../src/lib/components/ui/button-group/index.js';
  import { Combobox } from '../src/lib/components/ui/combobox/index.js';
  import { DatePicker } from '../src/lib/components/ui/date-picker/index.js';
  import { Input } from '../src/lib/components/ui/input/index.js';
  import * as InputGroup from '../src/lib/components/ui/input-group/index.js';
  import * as NativeSelect from '../src/lib/components/ui/native-select/index.js';
  import * as Select from '../src/lib/components/ui/select/index.js';

  const options = [{ value: 'daisy', label: 'Daisy' }];
</script>

<Input aria-label="Input" />
<InputGroup.Root><InputGroup.Input aria-label="Input group" /></InputGroup.Root>
<NativeSelect.Root aria-label="Native select"><NativeSelect.Option>Daisy</NativeSelect.Option></NativeSelect.Root>
<Select.Root type="single"><Select.Trigger aria-label="Select">Daisy</Select.Trigger></Select.Root>
<Combobox
  aria-label="Combobox"
  {options}
/>
<Combobox
  aria-label="Multiple combobox"
  type="multiple"
  value={['daisy']}
  {options}
/>
<DatePicker aria-label="Date" />
<ButtonGroup.Root aria-label="Search">
  <Input aria-label="Plant" />
  <Button
    variant="outline"
    size="icon"
    aria-label="Search"
  >
    S
  </Button>
</ButtonGroup.Root>
<Button disabled>Disabled</Button>
