import { type Component } from 'solid-js';
import type { ButtrBaseClient } from '@buttrbase/js-sdk';
export declare const ButtrBaseImage: Component<{
    assetId: string;
    width?: number;
    alt?: string;
    class?: string;
}>;
export declare const ButtrBaseChat: Component<{
    orgUuid: string;
    routing?: string;
    theme?: string;
    welcomeMessage?: string;
}>;
export declare function createButtrBasePosts(client: ButtrBaseClient, params: () => any): import("solid-js").Resource<any>;
export declare function createButtrBaseCustomVariables(client: ButtrBaseClient, keys: () => string[]): import("solid-js").Resource<Record<string, any>>;
