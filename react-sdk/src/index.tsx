import * as React from 'react';
import { useState, useEffect } from 'react';
import type { ButtrBaseClient } from '@buttrbase/js-sdk';

// --- Media Components ---

export interface ButtrBaseImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  assetId: string;
  width?: number;
}

export const ButtrBaseImage: React.FC<ButtrBaseImageProps> = ({ assetId, width = 800, ...props }) => {
  const baseUrl = `https://cdn.buttrbase.com/assets/${assetId}`;
  return (
    <picture>
      <source srcSet={`${baseUrl}?w=${width}&fmt=avif`} type="image/avif" />
      <source srcSet={`${baseUrl}?w=${width}&fmt=webp`} type="image/webp" />
      <img src={`${baseUrl}?w=${width}`} loading="lazy" {...props} />
    </picture>
  );
};

// --- Hooks ---

export function useButtrBasePosts(client: ButtrBaseClient, params?: any) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.blog.listPosts(params).then(setPosts).finally(() => setLoading(false));
  }, [client, JSON.stringify(params)]);

  return { posts, loading };
}

export function useButtrBaseCustomVariables(client: ButtrBaseClient, keys: string[]) {
  const [variables, setVariables] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all(keys.map(key => client.customVariables.get(key).catch(() => null)))
      .then(results => {
        const map: Record<string, any> = {};
        keys.forEach((key, i) => { if (results[i]) map[key] = results[i]; });
        setVariables(map);
      })
      .finally(() => setLoading(false));
  }, [client, JSON.stringify(keys)]);

  return { variables, loading };
}

// --- Chat Components ---

export interface ButtrBaseChatProps {
  orgUuid: string;
  routing?: 'cost-optimized' | 'fast' | 'reasoning';
  theme?: 'light' | 'dark';
  welcomeMessage?: string;
}

export const ButtrBaseChat: React.FC<ButtrBaseChatProps> = ({ 
  orgUuid, 
  routing = 'cost-optimized', 
  theme = 'light', 
  welcomeMessage = 'Hi! How can I help?' 
}) => {
  return (
    <div className={`buttrbase-chat-wrapper theme-${theme}`}>
      <div className="buttrbase-chat-header">Support Agent</div>
      <div className="buttrbase-chat-messages">
        <div className="buttrbase-chat-message bot">{welcomeMessage}</div>
      </div>
      <div className="buttrbase-chat-input-wrapper">
        <input type="text" placeholder="Type a message..." className="buttrbase-chat-input" />
        <button className="buttrbase-chat-send">Send</button>
      </div>
    </div>
  );
};
