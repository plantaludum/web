<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { dropFiles, fileOf } from '../../../../../test/files.js';
  import { FileDropzone } from './index.js';

  const sheet = fileOf('Fiche_Acer campestre_Botascopia.pdf', 'application/pdf');

  const { Story } = preview.meta({ title: 'Forms/File Dropzone', component: FileDropzone });
</script>

<Story name="Empty">
  {#snippet template()}
    <FileDropzone
      class="max-w-md"
      description="PNG, JPG or PDF, up to 5 MB each"
    />
  {/snippet}
</Story>

<Story
  name="With files"
  globals={{ locale: 'fr' }}
  play={async ({ canvas }) => {
    dropFiles(canvas.getByLabelText('Glisser-déposer des fichiers'), [
      fileOf('Feuille.png', 'image/png', 1_250_000),
      fileOf('Herbier.zip', 'application/zip'),
      fileOf('Fleur en gros plan, prise au printemps dans la prairie.jpg', 'image/jpeg', 5_400_000),
    ]);
    await expect(await canvas.findByText('Ce type de fichier n’est pas accepté')).toBeVisible();
    await expect(canvas.getByText(/^Le fichier dépasse 5\sMo$/)).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
  }}
>
  {#snippet template()}
    <FileDropzone
      class="max-w-md"
      description="PNG, JPG ou PDF, 5 Mo maximum par fichier"
      accept=".png,.jpg,.pdf"
      maxSize={5_000_000}
      value={[sheet]}
    />
  {/snippet}
</Story>

<Story name="Error and disabled">
  {#snippet template()}
    <div class="flex max-w-md flex-col gap-4">
      <FileDropzone
        aria-label="In error"
        aria-invalid="true"
      />
      <FileDropzone
        aria-label="Disabled"
        value={[sheet]}
        disabled
      />
    </div>
  {/snippet}
</Story>
