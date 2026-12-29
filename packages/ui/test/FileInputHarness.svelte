<script lang="ts">
  import * as Field from '../src/lib/components/ui/field/index.js';
  import { FileDropzone, FileInput } from '../src/lib/components/ui/file-input/index.js';
  import { fr } from '../src/lib/labels/fr.js';
  import { LabelsProvider } from '../src/lib/labels/index.js';
</script>

<LabelsProvider
  labels={fr}
  locale="fr"
>
  <form aria-label="Relevé">
    <Field.Field>
      <Field.Label for="sheet">Fiche</Field.Label>
      <FileInput
        id="sheet"
        name="sheet"
        accept=".pdf"
        maxSize={5_000_000}
        aria-describedby="sheet-help"
      />
      <Field.Description id="sheet-help">PDF, 5 Mo maximum</Field.Description>
    </Field.Field>
    <FileDropzone
      name="photos"
      accept="image/*"
      maxSize={5_000_000}
      description="Images, 5 Mo maximum"
    />
    <button type="reset">Vider</button>
  </form>
</LabelsProvider>
