import { ref, onMounted, watch, computed, defineComponent, h } from 'vue';
// --- Composables ---
export function useButtrBasePosts(client, params) {
    const posts = ref([]);
    const loading = ref(true);
    const error = ref(null);
    const fetchPosts = async () => {
        loading.value = true;
        try {
            posts.value = await client.blog.listPosts(params);
        }
        catch (e) {
            error.value = e;
        }
        finally {
            loading.value = false;
        }
    };
    onMounted(fetchPosts);
    watch(() => params, fetchPosts, { deep: true });
    return { posts, loading, error };
}
export function useButtrBaseCustomVariables(client, keys) {
    const variables = ref({});
    const loading = ref(true);
    const fetchVars = async () => {
        loading.value = true;
        const results = await Promise.all(keys.map(key => client.customVariables.get(key).catch(() => null)));
        const map = {};
        keys.forEach((key, i) => { if (results[i])
            map[key] = results[i]; });
        variables.value = map;
        loading.value = false;
    };
    onMounted(fetchVars);
    watch(() => keys, fetchVars, { deep: true });
    return { variables, loading };
}
// --- Components ---
export const ButtrBaseImage = defineComponent({
    name: 'ButtrBaseImage',
    props: {
        assetId: { type: String, required: true },
        width: { type: Number, default: 800 },
        alt: { type: String, default: '' },
        class: { type: String, default: '' }
    },
    setup(props) {
        const baseUrl = computed(() => `https://cdn.buttrbase.com/assets/${props.assetId}`);
        return () => h('picture', { class: props.class }, [
            h('source', { srcSet: `${baseUrl.value}?w=${props.width}&fmt=avif`, type: 'image/avif' }),
            h('source', { srcSet: `${baseUrl.value}?w=${props.width}&fmt=webp`, type: 'image/webp' }),
            h('img', { src: `${baseUrl.value}?w=${props.width}`, alt: props.alt, loading: 'lazy' })
        ]);
    }
});
export const ButtrBaseChat = defineComponent({
    name: 'ButtrBaseChat',
    props: {
        orgUuid: { type: String, required: true },
        routing: { type: String, default: 'cost-optimized' },
        theme: { type: String, default: 'light' },
        welcomeMessage: { type: String, default: 'Hi! How can I help?' }
    },
    setup(props) {
        return () => h('div', { class: `buttrbase-chat-wrapper theme-${props.theme}` }, [
            h('div', { class: 'buttrbase-chat-header' }, 'Support Agent'),
            h('div', { class: 'buttrbase-chat-messages' }, [
                h('div', { class: 'buttrbase-chat-message bot' }, props.welcomeMessage)
            ]),
            h('div', { class: 'buttrbase-chat-input-wrapper' }, [
                h('input', { type: 'text', placeholder: 'Type a message...', class: 'buttrbase-chat-input' }),
                h('button', { class: 'buttrbase-chat-send' }, 'Send')
            ])
        ]);
    }
});
