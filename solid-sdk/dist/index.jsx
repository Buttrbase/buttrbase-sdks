import { createResource } from 'solid-js';
// --- Components ---
export const ButtrBaseImage = (props) => {
    const baseUrl = () => `https://cdn.buttrbase.com/assets/${props.assetId}`;
    return (<picture class={props.class}>
      <source srcset={`${baseUrl()}?w=${props.width || 800}&fmt=avif`} type="image/avif"/>
      <source srcset={`${baseUrl()}?w=${props.width || 800}&fmt=webp`} type="image/webp"/>
      <img src={`${baseUrl()}?w=${props.width || 800}`} alt={props.alt || ''} loading="lazy"/>
    </picture>);
};
export const ButtrBaseChat = (props) => {
    return (<div class={`buttrbase-chat-wrapper theme-${props.theme || 'light'}`}>
      <div class="buttrbase-chat-header">Support Agent</div>
      <div class="buttrbase-chat-messages">
        <div class="buttrbase-chat-message bot">{props.welcomeMessage || 'Hi! How can I help?'}</div>
      </div>
      <div class="buttrbase-chat-input-wrapper">
        <input type="text" placeholder="Type a message..." class="buttrbase-chat-input"/>
        <button class="buttrbase-chat-send">Send</button>
      </div>
    </div>);
};
// --- Primitives ---
export function createButtrBasePosts(client, params) {
    const [posts] = createResource(params, (p) => client.blog.listPosts(p));
    return posts;
}
export function createButtrBaseCustomVariables(client, keys) {
    const [variables] = createResource(keys, async (k) => {
        const results = await Promise.all(k.map(key => client.customVariables.get(key).catch(() => null)));
        const map = {};
        k.forEach((key, i) => { if (results[i])
            map[key] = results[i]; });
        return map;
    });
    return variables;
}
