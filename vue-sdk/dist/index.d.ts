import type { ButtrBaseClient } from '@buttrbase/js-sdk';
export declare function useButtrBasePosts(client: ButtrBaseClient, params?: any): {
    posts: import("vue").Ref<any[], any[]>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<any, any>;
};
export declare function useButtrBaseCustomVariables(client: ButtrBaseClient, keys: string[]): {
    variables: import("vue").Ref<Record<string, any>, Record<string, any>>;
    loading: import("vue").Ref<boolean, boolean>;
};
export declare const ButtrBaseImage: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    assetId: {
        type: StringConstructor;
        required: true;
    };
    width: {
        type: NumberConstructor;
        default: number;
    };
    alt: {
        type: StringConstructor;
        default: string;
    };
    class: {
        type: StringConstructor;
        default: string;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    assetId: {
        type: StringConstructor;
        required: true;
    };
    width: {
        type: NumberConstructor;
        default: number;
    };
    alt: {
        type: StringConstructor;
        default: string;
    };
    class: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{}>, {
    width: number;
    alt: string;
    class: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const ButtrBaseChat: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    orgUuid: {
        type: StringConstructor;
        required: true;
    };
    routing: {
        type: StringConstructor;
        default: string;
    };
    theme: {
        type: StringConstructor;
        default: string;
    };
    welcomeMessage: {
        type: StringConstructor;
        default: string;
    };
}>, () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    orgUuid: {
        type: StringConstructor;
        required: true;
    };
    routing: {
        type: StringConstructor;
        default: string;
    };
    theme: {
        type: StringConstructor;
        default: string;
    };
    welcomeMessage: {
        type: StringConstructor;
        default: string;
    };
}>> & Readonly<{}>, {
    routing: string;
    theme: string;
    welcomeMessage: string;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
