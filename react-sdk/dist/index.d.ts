import * as React from 'react';
import type { ButtrBaseClient } from '@buttrbase/js-sdk';
export interface ButtrBaseImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    assetId: string;
    width?: number;
}
export declare const ButtrBaseImage: React.FC<ButtrBaseImageProps>;
export declare function useButtrBasePosts(client: ButtrBaseClient, params?: any): {
    posts: any[];
    loading: boolean;
};
export declare function useButtrBaseCustomVariables(client: ButtrBaseClient, keys: string[]): {
    variables: Record<string, any>;
    loading: boolean;
};
export interface ButtrBaseChatProps {
    orgUuid: string;
    routing?: 'cost-optimized' | 'fast' | 'reasoning';
    theme?: 'light' | 'dark';
    welcomeMessage?: string;
}
export declare const ButtrBaseChat: React.FC<ButtrBaseChatProps>;
