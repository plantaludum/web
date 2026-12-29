<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { dropFiles, fileOf } from '../../../../../test/files.js';
  import * as Field from '../field/index.js';
  import { FileInput } from './index.js';

  const sheet = fileOf('Fiche_Acer campestre_Botascopia.pdf', 'application/pdf');

  const { Story } = preview.meta({ title: 'Forms/File Input', component: FileInput });
</script>

<Story name="With a label">
  {#snippet template()}
    <Field.Field class="max-w-md">
      <Field.Label for="file-input">Species sheet</Field.Label>
      <FileInput
        id="file-input"
        accept=".pdf,.doc,.docx"
        maxSize={10_000_000}
        aria-describedby="file-input-help"
      />
      <Field.Description id="file-input-help">PDF or DOC, up to 10 MB. You can also drag a file in.</Field.Description>
    </Field.Field>
  {/snippet}
</Story>

<Story name="States">
  {#snippet template()}
    <div class="flex max-w-md flex-col gap-4">
      <FileInput aria-label="Empty" />
      <FileInput
        aria-label="Filled"
        value={sheet}
      />
      <FileInput
        aria-label="In error"
        aria-invalid="true"
      />
      <FileInput
        aria-label="Disabled"
        value={sheet}
        disabled
      />
    </div>
  {/snippet}
</Story>

<Story
  name="Refused file"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    dropFiles(canvas.getByLabelText('Fiche Parcourir'), [fileOf('Herbier.zip', 'application/zip')]);
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Ce type de fichier n’est pas accepté');
  }}
>
  {#snippet template()}
    <FileInput
      aria-label="Fiche"
      accept=".pdf"
      class="max-w-md"
    />
  {/snippet}
</Story>
