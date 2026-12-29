import config from '@plantaludum/config/eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(globalIgnores(['src/generated/']), config);
