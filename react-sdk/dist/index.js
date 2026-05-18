"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ButtrBaseChat = exports.ButtrBaseImage = void 0;
exports.useButtrBasePosts = useButtrBasePosts;
exports.useButtrBaseCustomVariables = useButtrBaseCustomVariables;
const React = __importStar(require("react"));
const react_1 = require("react");
const ButtrBaseImage = ({ assetId, width = 800, ...props }) => {
    const baseUrl = `https://cdn.buttrbase.com/assets/${assetId}`;
    return (React.createElement("picture", null,
        React.createElement("source", { srcSet: `${baseUrl}?w=${width}&fmt=avif`, type: "image/avif" }),
        React.createElement("source", { srcSet: `${baseUrl}?w=${width}&fmt=webp`, type: "image/webp" }),
        React.createElement("img", { src: `${baseUrl}?w=${width}`, loading: "lazy", ...props })));
};
exports.ButtrBaseImage = ButtrBaseImage;
// --- Hooks ---
function useButtrBasePosts(client, params) {
    const [posts, setPosts] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(true);
    (0, react_1.useEffect)(() => {
        client.blog.listPosts(params).then(setPosts).finally(() => setLoading(false));
    }, [client, JSON.stringify(params)]);
    return { posts, loading };
}
function useButtrBaseCustomVariables(client, keys) {
    const [variables, setVariables] = (0, react_1.useState)({});
    const [loading, setLoading] = (0, react_1.useState)(true);
    (0, react_1.useEffect)(() => {
        Promise.all(keys.map(key => client.customVariables.get(key).catch(() => null)))
            .then(results => {
            const map = {};
            keys.forEach((key, i) => { if (results[i])
                map[key] = results[i]; });
            setVariables(map);
        })
            .finally(() => setLoading(false));
    }, [client, JSON.stringify(keys)]);
    return { variables, loading };
}
const ButtrBaseChat = ({ orgUuid, routing = 'cost-optimized', theme = 'light', welcomeMessage = 'Hi! How can I help?' }) => {
    return (React.createElement("div", { className: `buttrbase-chat-wrapper theme-${theme}` },
        React.createElement("div", { className: "buttrbase-chat-header" }, "Support Agent"),
        React.createElement("div", { className: "buttrbase-chat-messages" },
            React.createElement("div", { className: "buttrbase-chat-message bot" }, welcomeMessage)),
        React.createElement("div", { className: "buttrbase-chat-input-wrapper" },
            React.createElement("input", { type: "text", placeholder: "Type a message...", className: "buttrbase-chat-input" }),
            React.createElement("button", { className: "buttrbase-chat-send" }, "Send"))));
};
exports.ButtrBaseChat = ButtrBaseChat;
