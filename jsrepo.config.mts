import { defineConfig } from 'jsrepo';

export default defineConfig({
    registries: ['github:ibelick/react-bits'],
    paths: {
        '*': './components/react-bits',
        component: './components/react-bits'
    },
});