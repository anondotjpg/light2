"use client";

import { useEffect, useState, useCallback, memo, useRef, useMemo } from "react";

interface TokenData {
  signature: string;
  mint: string;
  traderPublicKey: string;
  txType: string;
  tokenAmount: number;
  bondingCurveKey: string;
  vTokensInBondingCurve: number;
  vSolInBondingCurve: number;
  marketCapSol: number;
  name: string;
  symbol: string;
  description: string;
  image: string;
  metadata_uri: string;
  twitter?: string;
  telegram?: string;
  website?: string;
  timestamp: number;
  twitterEmbedHtml?: string;
  isValidTweet?: boolean;
}

interface GroupedToken {
  twitter: string;
  twitterEmbedHtml?: string;
  tokens: TokenData[];
}

const TwitterEmbed = memo(({ 
  twitterEmbedHtml, 
  twitter 
}: { 
  twitterEmbedHtml?: string; 
  twitter: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (containerRef.current && twitterEmbedHtml && !hasLoadedRef.current) {
      const loadWidgets = () => {
        if ((window as any).twttr?.widgets) {
          (window as any).twttr.widgets.load(containerRef.current);
          hasLoadedRef.current = true;
        } else {
          setTimeout(loadWidgets, 200);
        }
      };
      loadWidgets();
    }
  }, [twitterEmbedHtml]);

  if (!twitterEmbedHtml) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="w-5 h-5 border-2 border-white/10 border-t-white/30 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: twitterEmbedHtml }}
      className="twitter-embed-apple"
    />
  );
}, (prevProps, nextProps) => {
  return prevProps.twitterEmbedHtml === nextProps.twitterEmbedHtml;
});

TwitterEmbed.displayName = 'TwitterEmbed';

const TokenChip = memo(({ 
  token, 
  onCopy 
}: { 
  token: TokenData; 
  onCopy: (mint: string) => void;
}) => {
  return (
    <div 
      className="group flex flex-col gap-4 p-6 bg-white/[0.04] hover:bg-white/[0.06] rounded-[14px] transition-all duration-200 hover:scale-[1.01] border border-white/[0.08] hover:border-white/[0.12]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          {token.image && (
            <img
              src={token.image}
              alt={token.name}
              className="w-[64px] h-[64px] rounded-[14px] object-cover bg-white/[0.02] ring-1 ring-white/[0.06] flex-shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          )}
          
          <div className="flex-1 min-w-0">
            <h4 className="text-[16px] font-semibold text-white/95 mb-1 truncate tracking-[-0.01em] leading-tight">
              {token.name}
            </h4>
            <span className="text-[14px] text-white/40 font-mono tracking-tight">
              {token.symbol}
            </span>
          </div>
        </div>
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            onCopy(token.mint);
          }}
          className="px-2.5 py-1.5 rounded-[8px] text-[11px] font-mono bg-white/[0.04] hover:bg-white/[0.08] text-white/45 hover:text-white/70 transition-all duration-150 border border-white/[0.06] hover:border-white/[0.10] flex-shrink-0"
          title="Copy Contract Address"
        >
          {token.mint.slice(0, 4)}...{token.mint.slice(-4)}
        </button>
      </div>
      
      {token.description && (
        <p className="text-[14px] text-white/55 line-clamp-3 leading-[1.5]">
          {token.description}
        </p>
      )}
      
      <div className="flex items-center gap-2.5 flex-wrap pt-3 border-t border-white/[0.06] mt-auto">
        <button
          onClick={(e) => {
            e.stopPropagation();
            // Buy functionality here
          }}
          className="flex-1 min-w-[120px] px-4 py-2.5 rounded-[10px] text-[13px] font-semibold bg-[#0a84ff] hover:bg-[#0077ed] text-white transition-all duration-150 shadow-sm hover:shadow-md"
          title="Buy Token"
        >
          Buy Token
        </button>
        
        {token.telegram && (
          <a
            href={token.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2.5 rounded-[10px] text-[13px] bg-white/[0.04] hover:bg-white/[0.08] text-white/45 hover:text-white/70 transition-all duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            Telegram
          </a>
        )}
        
        {token.website && (
          <a
            href={token.website}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2.5 rounded-[10px] text-[13px] bg-white/[0.04] hover:bg-white/[0.08] text-white/45 hover:text-white/70 transition-all duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            Website
          </a>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.token.mint === nextProps.token.mint &&
         prevProps.token.name === nextProps.token.name &&
         prevProps.token.symbol === nextProps.token.symbol;
});

TokenChip.displayName = 'TokenChip';

const MemoizedTwitterContainer = memo(({ 
  twitterEmbedHtml, 
  twitter 
}: { 
  twitterEmbedHtml?: string; 
  twitter: string;
}) => {
  return (
    <div className="w-full flex-shrink-0 overflow-hidden">
      <TwitterEmbed 
        twitterEmbedHtml={twitterEmbedHtml}
        twitter={twitter}
      />
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.twitterEmbedHtml === nextProps.twitterEmbedHtml &&
         prevProps.twitter === nextProps.twitter;
});

MemoizedTwitterContainer.displayName = 'MemoizedTwitterContainer';

const TokenList = memo(({ 
  tokens, 
  onCopy,
  hasMore,
  moreCount
}: { 
  tokens: TokenData[];
  onCopy: (mint: string) => void;
  hasMore: boolean;
  moreCount: number;
}) => {
  return (
    <div className="flex-1 flex flex-col gap-3">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5">
        {tokens.map((token, idx) => (
          <TokenChip
            key={token.mint || `${token.signature}-${idx}`}
            token={token}
            onCopy={onCopy}
          />
        ))}
      </div>
      
      {hasMore && (
        <div className="text-[13px] text-white/30 text-center py-3 bg-white/[0.02] rounded-[12px] border border-white/[0.04] font-medium">
          +{moreCount} more tokens with this tweet
        </div>
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  if (prevProps.tokens.length !== nextProps.tokens.length) return false;
  if (prevProps.hasMore !== nextProps.hasMore) return false;
  if (prevProps.moreCount !== nextProps.moreCount) return false;
  
  for (let i = 0; i < prevProps.tokens.length; i++) {
    if (prevProps.tokens[i].mint !== nextProps.tokens[i].mint) return false;
  }
  
  return true;
});

TokenList.displayName = 'TokenList';

const GroupedTokenDisplay = memo(({ 
  item, 
  onCopy 
}: { 
  item: GroupedToken; 
  onCopy: (mint: string) => void;
}) => {
  // Sort tokens oldest first
  const sortedTokens = [...item.tokens].sort((a, b) => a.timestamp - b.timestamp);
  const displayTokens = sortedTokens.slice(0, 8);
  const hasMore = item.tokens.length > 8;
  
  const [, setUpdateTrigger] = useState(0);

  useEffect(() => {
    // Update every second to refresh "time ago"
    const interval = setInterval(() => {
      setUpdateTrigger(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  };

  return (
    <div className="flex flex-col gap-4 bg-white/[0.02] border border-white/[0.06] rounded-[18px] p-5 hover:bg-white/[0.03] hover:border-white/[0.08] transition-all duration-200">
      {/* Compact token grid on top */}
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          {displayTokens.map((token, idx) => (
            <div 
              key={token.mint || `${token.signature}-${idx}`}
              className="group flex flex-col gap-2 p-3 bg-white/[0.03] hover:bg-white/[0.06] rounded-[10px] transition-all duration-200 border border-white/[0.06] hover:border-white/[0.12]"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start gap-2">
                  {token.image && (
                    <img
                      src={token.image}
                      alt={token.name}
                      className="w-[32px] h-[32px] rounded-[8px] object-cover bg-white/[0.02] ring-1 ring-white/[0.04] flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-[12px] font-semibold text-white/90 line-clamp-2 leading-tight">
                        {token.name}
                    </h4>
                    <span className="text-[10px] text-white/35 font-mono block">
                      {token.symbol}
                    </span>
                  </div>
                </div>
                
                {/* Time and social icons on separate row */}
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-[#30d158] font-medium">
                    {getTimeAgo(token.timestamp)}
                  </span>
                  
                  {(token.telegram || token.website) && (
                    <div className="flex items-center gap-0.5">
                      {token.telegram && (
                        <a
                          href={token.telegram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-0.5 rounded-[4px] bg-white/[0.04] hover:bg-white/[0.08] text-white/35 hover:text-white/60 transition-all duration-150"
                          title="Telegram"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                          </svg>
                        </a>
                      )}
                      
                      {token.website && (
                        <a
                          href={token.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-0.5 rounded-[4px] bg-white/[0.04] hover:bg-white/[0.08] text-white/35 hover:text-white/60 transition-all duration-150"
                          title="Website"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/>
                          </svg>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCopy(token.mint);
                }}
                className="w-full px-2 py-1 rounded-[6px] text-[9px] font-mono bg-white/[0.02] hover:bg-white/[0.04] text-white/30 hover:text-white/50 transition-all duration-150 border border-white/[0.04] truncate"
                title={token.mint}
              >
                {token.mint.slice(0, 4)}...{token.mint.slice(-4)}
              </button>
              
              <div className="grid grid-cols-1 gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    // Buy 0.5 SOL
                  }}
                  className="px-1.5 py-1.5 rounded-[6px] text-[10px] font-semibold bg-white/[0.06] hover:bg-white/[0.10] text-white/80 transition-all duration-150 border border-white/[0.15]"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-4">
                    <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
        
        {hasMore && (
          <div className="text-[11px] text-white/25 text-center py-2 bg-white/[0.02] rounded-[8px] border border-white/[0.04] font-medium">
            +{item.tokens.length - 8} more
          </div>
        )}
      </div>
      
      {/* Tweet at bottom */}
      {item.twitter && (
        <div className="w-full bg-white/[0.02] rounded-[14px] overflow-hidden border border-white/[0.06]">
          <MemoizedTwitterContainer
            twitterEmbedHtml={item.twitterEmbedHtml}
            twitter={item.twitter}
          />
        </div>
      )}
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.item.twitter === nextProps.item.twitter &&
         prevProps.item.twitterEmbedHtml === nextProps.item.twitterEmbedHtml &&
         prevProps.item.tokens.length === nextProps.item.tokens.length;
});

GroupedTokenDisplay.displayName = 'GroupedTokenDisplay';

const SingleTokenDisplay = memo(({ 
  token, 
  onCopy 
}: { 
  token: TokenData; 
  onCopy: (mint: string) => void;
}) => {
  const [, setUpdateTrigger] = useState(0);

  useEffect(() => {
    // Update every second to refresh "time ago"
    const interval = setInterval(() => {
      setUpdateTrigger(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="flex flex-col gap-4 bg-white/[0.02] border border-white/[0.06] rounded-[8px] p-5 hover:bg-white/[0.03] hover:border-white/[0.08] transition-all duration-200">
      {/* Token info on top */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => {
                // Buy 0.5 SOL
              }}
              className="flex justify-center px-3 py-2 rounded-[10px] text-[13px] font-semibold bg-white/[0.06] hover:bg-white/[0.10] text-white/80 transition-all duration-150 border border-white/[0.15] shadow-sm"
              title="Buy 0.5 SOL"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-6">
                <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex items-start gap-3">
          {token.image && (
            <img
              src={token.image}
              alt={token.name}
              className="w-[56px] h-[56px] rounded-[12px] object-cover bg-white/[0.02] ring-1 ring-white/[0.06] flex-shrink-0"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56'%3E%3Crect width='56' height='56' fill='%23ffffff' opacity='0.02'/%3E%3C/svg%3E";
              }}
            />
          )}
          
          <button
            onClick={() => onCopy(token.mint)}
            className="px-2 py-1 rounded-[6px] text-[7px] font-mono absolute top-[2px] right-[2px] text-white/30 hover:text-white/50 transition-all duration-150"
            title={token.mint}
          >
            {token.mint.slice(0, 4)}...{token.mint.slice(-4)}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <h3 className="text-[12px] font-semibold text-white/95 line-clamp-2 tracking-[-0.01em] leading-tight">
                {token.name || "Unnamed"}
              </h3>
              <span className="text-[10px] text-[#30d158] font-medium flex-shrink-0">
                {getTimeAgo(token.timestamp)}
              </span>
              
              {/* Social icons */}
              <div className="flex items-center gap-1 ml-auto">
                {token.telegram && (
                  <a
                    href={token.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded-[6px] text-white/40 hover:text-white/70 transition-all duration-150"
                    title="Telegram"
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                    </svg>
                  </a>
                )}
                
                {token.website && (
                  <a
                    href={token.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 rounded-[6px] text-white/40 hover:text-white/70 transition-all duration-150"
                    title="Website"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/>
                    </svg>
                  </a>
                )}
              </div>
            </div>
            <span className="text-[15px] text-white/40 font-mono tracking-tight block mb-2">
              {token.symbol || "N/A"}
            </span>
          </div>
        </div>
        
        {token.description && (
          <p className="text-[13px] text-white/50 line-clamp-3 leading-[1.5] hidden">
            {token.description}
          </p>
        )}

      </div>

      {/* Tweet at bottom */}
      {token.twitter && (
        <div className="w-full bg-white/[0.02] rounded-[14px] overflow-hidden border border-white/[0.06]">
          <TwitterEmbed
            twitterEmbedHtml={token.twitterEmbedHtml}
            twitter={token.twitter}
          />
        </div>
      )}
    </div>
  );
});

SingleTokenDisplay.displayName = 'SingleTokenDisplay';

export default function Light() {
  const [tokens, setTokens] = useState<TokenData[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting...");
  const [copiedMint, setCopiedMint] = useState<string | null>(null);
  const twitterScriptLoaded = useRef(false);

  useEffect(() => {
    if (twitterScriptLoaded.current) return;

    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    script.onload = () => {
      twitterScriptLoaded.current = true;
    };
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;

    const connect = () => {
      try {
        ws = new WebSocket("wss://pumpportal.fun/api/data");

        ws.onopen = () => {
          setIsConnected(true);
          setConnectionStatus("connected");

          const payload = {
            method: "subscribeNewToken",
          };
          ws?.send(JSON.stringify(payload));
        };

        ws.onmessage = async (event) => {
          try {
            const data = JSON.parse(event.data);
            
            if (!data.timestamp) {
              data.timestamp = Date.now();
            }

            if (data.uri) {
              try {
                const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(data.uri)}`;
                const metadataResponse = await fetch(proxyUrl);
                if (metadataResponse.ok) {
                  const metadata = await metadataResponse.json();
                  Object.assign(data, {
                    name: metadata.name,
                    symbol: metadata.symbol,
                    description: metadata.description,
                    image: metadata.image,
                    twitter: metadata.twitter,
                    telegram: metadata.telegram,
                    website: metadata.website,
                  });
                }
              } catch (metadataError) {
                // Silently handle metadata fetch errors
              }
            }

            if (data.twitter) {
              try {
                const isTweet = data.twitter.includes('/status/');
                
                if (isTweet) {
                  const tweetUrl = encodeURIComponent(data.twitter);
                  const oembedResponse = await fetch(
                    `https://publish.twitter.com/oembed?url=${tweetUrl}&theme=dark&dnt=true`
                  );
                  if (oembedResponse.ok) {
                    const oembedData = await oembedResponse.json();
                    data.twitterEmbedHtml = oembedData.html;
                    data.isValidTweet = true;
                  }
                } else {
                  data.isValidTweet = false;
                }
              } catch (embedError) {
                data.isValidTweet = false;
              }
            } else {
              data.isValidTweet = false;
            }

            if (data.isValidTweet) {
              setTokens((prev) => {
                const exists = prev.some(token => token.mint === data.mint);
                if (exists) {
                  return prev;
                }
                return [data, ...prev].slice(0, 50);
              });
            }
          } catch (error) {
            // Silently handle parsing errors
          }
        };

        ws.onerror = () => {
          setConnectionStatus("Error occurred");
        };

        ws.onclose = () => {
          setIsConnected(false);
          setConnectionStatus("Disconnected. Reconnecting...");

          reconnectTimeout = setTimeout(() => {
            connect();
          }, 3000);
        };
      } catch (error) {
        setConnectionStatus("Failed to connect");
      }
    };

    connect();

    return () => {
      clearTimeout(reconnectTimeout);
      if (ws) {
        ws.close();
      }
    };
  }, []);

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMint(text);
    setTimeout(() => setCopiedMint(null), 2000);
  }, []);

  const groupedTokens = useCallback((): (TokenData | GroupedToken)[] => {
    const result: (TokenData | GroupedToken)[] = [];
    let i = 0;
    
    while (i < tokens.length) {
      const currentToken = tokens[i];
      
      if (!currentToken.twitter) {
        result.push(currentToken);
        i++;
        continue;
      }
      
      const groupTokens = [currentToken];
      let j = i + 1;
      
      while (j < tokens.length && 
             tokens[j].twitter && 
             tokens[j].twitter === currentToken.twitter) {
        groupTokens.push(tokens[j]);
        j++;
      }
      
      if (groupTokens.length > 1) {
        result.push({
          twitter: currentToken.twitter,
          twitterEmbedHtml: currentToken.twitterEmbedHtml,
          tokens: groupTokens
        });
        i = j;
      } else {
        result.push(currentToken);
        i++;
      }
    }
    
    return result;
  }, [tokens]);

  const isGroupedToken = (item: TokenData | GroupedToken): item is GroupedToken => {
    return 'tokens' in item;
  };

  const grouped = useMemo(() => groupedTokens(), [groupedTokens]);

  return (
    <div className="min-h-screen bg-[#000000] text-white">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
        
        * {
          font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        
        body {
          background: #000000;
        }
        
        .twitter-tweet {
          margin: 0 !important;
        }
        
        .twitter-embed-apple {
          overflow: hidden;
          display: flex;
          align-items: flex-start;
          justify-content: center;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        ::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.08);
          border-radius: 5px;
          border: 2px solid transparent;
          background-clip: padding-box;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.12);
          background-clip: padding-box;
        }

        .scrollbar-thin::-webkit-scrollbar {
          height: 8px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 4px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.15);
        }
      `}</style>

      <div className="max-w-[2000px] mx-auto px-8 py-4">
        {/* Minimal Apple-style header */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-[10px]">
              <div
                className={`w-[6px] h-[6px] rounded-full ${
                  isConnected ? "bg-[#30d158]" : "bg-[#ff453a]"
                }`}
              ></div>
              <span className="text-[13px] text-white/50 font-medium">{connectionStatus}</span>
            </div>
            
            <div className="px-3.5 py-2 rounded-[10px]">
              <span className="text-[13px] text-white/50 font-medium tabular-nums">
                {tokens.length} tokens · {grouped.length} groups
              </span>
            </div>
          </div>
        </div>

        {/* Token feed */}
        {tokens.length === 0 ? (
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-[18px] p-16 text-center">
            <div className="text-[48px] mb-4 opacity-20">⏳</div>
            <h3 className="text-[17px] font-semibold text-white/70 mb-2 tracking-[-0.01em]">Waiting for tokens</h3>
            <p className="text-[14px] text-white/40 max-w-md mx-auto">
              Listening for new token launches with validated Twitter posts
            </p>
          </div>
        ) : (
          <div className="flex md:flex-row flex-col md:overflow-x-auto md:space-x-4 space-y-4 md:space-y-0 pb-4">
            {grouped.map((item, index) => {
              const key = isGroupedToken(item) 
                ? `group-${item.twitter}-${item.tokens[0]?.mint}` 
                : `single-${item.mint || item.signature}`;
                
              return (
                <div 
                  key={key}
                  className="animate-fadeIn md:flex-shrink-0 md:w-[350px]"
                  style={{ animationDelay: `${Math.min(index * 40, 200)}ms` }}
                >
                  {isGroupedToken(item) ? (
                    <GroupedTokenDisplay
                      item={item}
                      onCopy={copyToClipboard}
                    />
                  ) : (
                    <SingleTokenDisplay
                      token={item}
                      onCopy={copyToClipboard}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Apple-style toast */}
      {copiedMint && (
        <div className="fixed bottom-8 right-8 animate-fadeIn">
          <div className="bg-white/[0.10] backdrop-blur-2xl border border-white/[0.15] rounded-[14px] px-5 py-3.5 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <svg className="w-[18px] h-[18px] text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-[14px] font-medium text-white/80">Copied to clipboard</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}