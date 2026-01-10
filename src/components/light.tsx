"use client";

import {
  useEffect,
  useState,
  useCallback,
  memo,
  useRef,
  useMemo,
  useSyncExternalStore,
} from "react";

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
  lastTradeTime?: number;
  initialBuy?: number;
  solAmount?: number;
  devAddress?: string;
  devSold?: boolean;
}

interface GroupedToken {
  twitter: string;
  twitterEmbedHtml?: string;
  tokens: TokenData[];
}

/* ----------------------- Global 1s ticker for timeago ---------------------- */

let globalNow = Date.now();
let globalInterval: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function startGlobalTimer() {
  if (globalInterval !== null) return;
  globalInterval = setInterval(() => {
    globalNow = Date.now();
    listeners.forEach((fn) => fn());
  }, 1000);
}

function stopGlobalTimer() {
  if (globalInterval !== null) {
    clearInterval(globalInterval);
    globalInterval = null;
  }
}

function subscribeGlobalNow(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) startGlobalTimer();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopGlobalTimer();
  };
}

const getSnapshot = () => globalNow;
const getServerSnapshot = () => Date.now();

function useGlobalNow() {
  return useSyncExternalStore(
    subscribeGlobalNow,
    getSnapshot,
    getServerSnapshot
  );
}

const TimeAgo = memo(
  ({
    timestamp,
    variant = "short",
    className,
  }: {
    timestamp: number;
    variant?: "short" | "long";
    className?: string;
  }) => {
    const now = useGlobalNow();

    const label = useMemo(() => {
      const diffMs = Math.max(0, now - timestamp);
      const seconds = Math.floor(diffMs / 1000);

      if (variant === "short") {
        if (seconds < 60) return `${seconds}s`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h`;
        const days = Math.floor(hours / 24);
        return `${days}d`;
      } else {
        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
      }
    }, [now, timestamp, variant]);

    return <span className={className}>{label}</span>;
  }
);

TimeAgo.displayName = "TimeAgo";

/* ------------------------------- Components -------------------------------- */

const TwitterEmbed = memo(
  ({
    twitterEmbedHtml,
    twitter,
  }: {
    twitterEmbedHtml?: string;
    twitter: string;
  }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const hasLoadedRef = useRef(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
      if (containerRef.current && twitterEmbedHtml && !hasLoadedRef.current) {
        const loadWidgets = () => {
          const twttr = (window as any).twttr;
          if (twttr?.widgets) {
            twttr.widgets.load(containerRef.current);
            hasLoadedRef.current = true;
          } else {
            timeoutRef.current = setTimeout(loadWidgets, 200);
          }
        };
        loadWidgets();
      }

      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };
    }, [twitterEmbedHtml]);

    useEffect(() => {
      return () => {
        const twttr = (window as any).twttr;
    
        try {
          // Ask Twitter to clean up any widgets it knows about
          if (twttr?.widgets?.destroy) {
            // No args – let it destroy all known widgets
            twttr.widgets.destroy();
          }
        } catch {
          // swallow any Twitter weirdness
        }
    
        // Then clear our container so GC can reclaim the DOM
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }
      };
    }, []);    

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
  },
  (prevProps, nextProps) =>
    prevProps.twitterEmbedHtml === nextProps.twitterEmbedHtml
);

TwitterEmbed.displayName = "TwitterEmbed";

const MarketCapBadge = memo(
  ({
    marketCapSol,
    lastTradeTime,
    solPrice,
  }: {
    marketCapSol: number;
    lastTradeTime?: number;
    solPrice: number;
  }) => {
    const [isRecent, setIsRecent] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
      if (lastTradeTime) {
        setIsRecent(true);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setIsRecent(false), 2000);
      }

      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };
    }, [lastTradeTime]);

    const marketCapUSD = marketCapSol * solPrice;

    return (
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-[8px] transition-all duration-300 ${
          isRecent
            ? "bg-[#30d158]/20 border-[#30d158]/40"
            : "bg-white/[0.04] border-white/[0.08]"
        } border`}
      >
        <svg
          className={`w-3.5 h-3.5 transition-colors ${
            isRecent ? "text-[#30d158]" : "text-white/40"
          }`}
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.91s4.18 1.39 4.18 3.91c-.01 1.83-1.38 2.83-3.12 3.16z" />
        </svg>
        <span
          className={`text-[13px] font-semibold tabular-nums transition-colors ${
            isRecent ? "text-[#30d158]" : "text-white/70"
          }`}
        >
          $
          {marketCapUSD >= 1000
            ? (marketCapUSD / 1000).toFixed(2) + "K"
            : marketCapUSD.toFixed(2)}
        </span>
      </div>
    );
  }
);

MarketCapBadge.displayName = "MarketCapBadge";

const TokenChip = memo(
  ({
    token,
    onCopy,
    solPrice,
  }: {
    token: TokenData;
    onCopy: (mint: string) => void;
    solPrice: number;
  }) => {
    return (
      <div className="group flex flex-col gap-4 p-6 bg-white/[0.04] hover:bg-white/[0.06] rounded-[14px] transition-all duration-200 hover:scale-[1.01] border border-white/[0.08] hover:border-white/[0.12]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {token.image && (
              <img
                src={token.image}
                alt={token.name}
                className="w-[64px] h-[64px] rounded-[14px] object-cover bg-white/[0.02] ring-1 ring-white/[0.06] flex-shrink-0"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            )}

            <div className="flex-1 min-w-0">
              <h4 className="text-[16px] font-semibold text-white/95 mb-1 truncate tracking-[-0.01em] leading-tight">
                {token.name}
              </h4>
              <div className="flex items-center gap-2">
                <span className="text-[14px] text-white/40 font-mono tracking-tight">
                  {token.symbol}
                </span>
                <span
                  className={`text-[11px] font-bold tabular-nums transition-colors ${
                    token.lastTradeTime &&
                    Date.now() - token.lastTradeTime < 2000
                      ? "text-[#30d158]"
                      : "text-[#30d158]/70"
                  }`}
                >
                  {(token.marketCapSol * solPrice) >= 1000
                    ? ((token.marketCapSol * solPrice) / 1000).toFixed(2) +
                      "K"
                    : (token.marketCapSol * solPrice).toFixed(2)}
                </span>
              </div>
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
  },
  (prevProps, nextProps) =>
    prevProps.token.mint === nextProps.token.mint &&
    prevProps.token.marketCapSol === nextProps.token.marketCapSol &&
    prevProps.token.lastTradeTime === nextProps.token.lastTradeTime &&
    prevProps.token.devSold === nextProps.token.devSold &&
    prevProps.solPrice === nextProps.solPrice
);

TokenChip.displayName = "TokenChip";

const MemoizedTwitterContainer = memo(
  ({
    twitterEmbedHtml,
    twitter,
  }: {
    twitterEmbedHtml?: string;
    twitter: string;
  }) => {
    return (
      <div className="w-full flex-shrink-0 overflow-hidden">
        <TwitterEmbed twitterEmbedHtml={twitterEmbedHtml} twitter={twitter} />
      </div>
    );
  },
  (prevProps, nextProps) =>
    prevProps.twitterEmbedHtml === nextProps.twitterEmbedHtml &&
    prevProps.twitter === nextProps.twitter
);

MemoizedTwitterContainer.displayName = "MemoizedTwitterContainer";

const getSolAmountColor = (token: TokenData) => {
  if (token.devSold) return "text-[#ff453a]";
  if (token.solAmount && token.solAmount > 1) return "text-[#ffd60a]";
  return "text-white/40";
};

const GroupedTokenDisplay = memo(
  ({
    item,
    onCopy,
    solPrice,
  }: {
    item: GroupedToken;
    onCopy: (mint: string) => void;
    solPrice: number;
  }) => {
    const sortedTokens = useMemo(
      () => [...item.tokens].sort((a, b) => a.timestamp - b.timestamp),
      [item.tokens]
    );
    const displayTokens = sortedTokens.slice(0, 8);
    const hasMore = item.tokens.length > 8;

    return (
      <div className="flex flex-col gap-4 bg-white/[0.02] border border-white/[0.06] rounded-[18px] p-5 hover:bg-white/[0.03] hover:border-white/[0.08] transition-all duration-200">
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            {displayTokens.map((token, idx) => (
              <div
                key={token.mint || `${token.signature}-${idx}`}
                className="group relative flex flex-col gap-2 p-3 bg-white/[0.03] rounded-[10px] transition-all duration-200 border border-white/[0.06]"
              >
                <div className="flex flex-col gap-2 mb-1">
                  <div className="grid grid-cols-1 gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className="px-1.5 py-1.5 rounded-[6px] text-[10px] font-semibold bg-white/[0.06] hover:bg-white/[0.10] text-white/80 transition-all duration-150 border border-white/[0.15] cursor-pointer"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="size-4"
                      >
                        <path
                          fillRule="evenodd"
                          d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="flex items-start gap-2">
                    {token.image && (
                      <img
                        src={token.image}
                        alt={token.name}
                        className="w-[36px] h-[36px] rounded-[8px] object-cover bg-white/[0.02] ring-1 ring-white/[0.04] flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    )}

                    <div className="flex-1 min-w-0">
                      <h4 className="text-[12px] font-semibold text-white/90 line-clamp-2 leading-tight">
                        {token.name}
                      </h4>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-white/35 font-mono">
                          {token.symbol}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-[11px] font-bold tabular-nums transition-colors ${
                          token.lastTradeTime &&
                          Date.now() - token.lastTradeTime < 2000
                            ? "text-[#30d158]"
                            : "text-[#30d158]/70"
                        }`}
                      >
                        {(token.marketCapSol * solPrice) >= 1000
                          ? (
                              (token.marketCapSol * solPrice) /
                              1000
                            ).toFixed(2) + "K"
                          : (token.marketCapSol * solPrice).toFixed(2)}
                      </span>
                      <span
                        className={`text-[9px] font-medium ${getSolAmountColor(
                          token
                        )}`}
                      >
                        {token.solAmount
                          ? token.solAmount.toFixed(2)
                          : "0"}{" "}
                        SOL
                      </span>
                    </div>
                    <TimeAgo
                      timestamp={token.timestamp}
                      variant="short"
                      className="text-[9px] text-[#0a84ff] font-medium"
                    />
                  </div>
                </div>

                <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {token.telegram && (
                      <a
                        href={token.telegram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-0.5 rounded-[4px] text-white/35 hover:text-white/60 transition-all duration-150"
                        title="Telegram"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg
                          className="w-2.5 h-2.5"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M21.9 3.6c-.2-.2-.5-.2-.9 0L2.6 11.1c-.4.2-.6.5-.6.8 0 .3.2.6.6.7l4.6 1.6 1.8 5.4c.1.3.3.5.6.5h.1c.3 0 .5-.1.7-.3l2.6-2.6 4.9 3.6c.2.1.4.2.6.2.1 0 .2 0 .3-.1.3-.1.5-.4.5-.7L22 4.4c0-.3-.1-.6-.3-.8z" />
                        </svg>
                      </a>
                    )}
                    {token.website && (
                      <a
                        href={token.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-0.5 rounded-[4px] text-white/35 hover:text-white/60 transition-all duration-150"
                        title="Website"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg
                          className="w-2.5 h-2.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                          />
                        </svg>
                      </a>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopy(token.mint);
                    }}
                    className="text-[7px] font-mono text-white/25 hover:text-white/50 transition-all duration-150"
                    title={token.mint}
                  >
                    {token.mint.slice(0, 4)}...{token.mint.slice(-4)}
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
  },
  (prevProps, nextProps) => {
    if (prevProps.item.tokens.length !== nextProps.item.tokens.length)
      return false;
    if (prevProps.solPrice !== nextProps.solPrice) return false;
    for (
      let i = 0;
      i < Math.min(prevProps.item.tokens.length, nextProps.item.tokens.length);
      i++
    ) {
      const prev = prevProps.item.tokens[i];
      const next = nextProps.item.tokens[i];
      if (
        prev.marketCapSol !== next.marketCapSol ||
        prev.lastTradeTime !== next.lastTradeTime ||
        prev.devSold !== next.devSold
      ) {
        return false;
      }
    }
    return (
      prevProps.item.twitter === nextProps.item.twitter &&
      prevProps.item.twitterEmbedHtml === nextProps.item.twitterEmbedHtml
    );
  }
);

GroupedTokenDisplay.displayName = "GroupedTokenDisplay";

const SingleTokenDisplay = memo(
  ({
    token,
    onCopy,
    solPrice,
  }: {
    token: TokenData;
    onCopy: (mint: string) => void;
    solPrice: number;
  }) => {
    return (
      <div className="flex flex-col gap-2 bg-white/[0.02] border border-white/[0.06] rounded-[8px] p-5 hover:bg-white/[0.03] hover:border-white/[0.08] transition-all duration-200">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => {}}
                className="flex justify-center px-3 py-2 rounded-[10px] text-[13px] font-semibold bg-white/[0.06] hover:bg-white/[0.10] text-white/80 transition-all duration-150 border border-white/[0.15] shadow-sm cursor-pointer"
                title="Buy 0.5 SOL"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-6"
                >
                  <path
                    fillRule="evenodd"
                    d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.75a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .913-.143Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex items-start gap-3">
            {token.image && (
              <img
                src={token.image}
                alt={token.name}
                className="w-[60px] h-[60px] rounded-[12px] object-cover bg-white/[0.02] ring-1 ring-white/[0.06] flex-shrink-0"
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
              <h3 className="text-[12px] font-semibold text-white/95 line-clamp-2 tracking-[-0.01em] leading-tight mb-1">
                {token.name || "Unnamed"}
              </h3>
              <div className="flex items-center gap-1">
                <span className="text-[15px] text-white/40 font-mono tracking-tight">
                  {token.symbol || "N/A"}
                </span>
                <div className="flex items-center gap-[1px] ml-auto">
                  {token.telegram && (
                    <a
                      href={token.telegram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 rounded-[6px] text-white/40 hover:text-white/70 transition-all duration-150"
                      title="Telegram"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M21.9 3.6c-.2-.2-.5-.2-.9 0L2.6 11.1c-.4.2-.6.5-.6.8 0 .3.2.6.6.7l4.6 1.6 1.8 5.4c.1.3.3.5.6.5h.1c.3 0 .5-.1.7-.3l2.6-2.6 4.9 3.6c.2.1.4.2.6.2.1 0 .2 0 .3-.1.3-.1.5-.4.5-.7L22 4.4c0-.3-.1-.6-.3-.8z" />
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
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                        />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[14px] font-bold tabular-nums transition-colors ${
                      token.lastTradeTime &&
                      Date.now() - token.lastTradeTime < 2000
                        ? "text-[#30d158]"
                        : "text-[#30d158]/70"
                    }`}
                  >
                    {(token.marketCapSol * solPrice) >= 1000
                      ? (
                          (token.marketCapSol * solPrice) /
                          1000
                        ).toFixed(2) + "K"
                      : (token.marketCapSol * solPrice).toFixed(2)}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${getSolAmountColor(
                      token
                    )}`}
                  >
                    {token.solAmount ? token.solAmount.toFixed(2) : "0"} SOL
                  </span>
                </div>
                <TimeAgo
                  timestamp={token.timestamp}
                  variant="long"
                  className="text-[10px] text-[#0a84ff] font-medium"
                />
              </div>
            </div>
          </div>

          {token.description && (
            <p className="text-[13px] text-white/50 line-clamp-3 leading-[1.5] hidden">
              {token.description}
            </p>
          )}
        </div>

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
  },
  (prevProps, nextProps) => {
    return (
      prevProps.token.mint === nextProps.token.mint &&
      prevProps.token.marketCapSol === nextProps.token.marketCapSol &&
      prevProps.token.lastTradeTime === nextProps.token.lastTradeTime &&
      prevProps.token.devSold === nextProps.token.devSold &&
      prevProps.solPrice === nextProps.solPrice
    );
  }
);

SingleTokenDisplay.displayName = "SingleTokenDisplay";

/* --------------------------------- Light ---------------------------------- */

export default function Light() {
  const [tokens, setTokens] = useState<TokenData[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting...");
  const [copiedMint, setCopiedMint] = useState<string | null>(null);
  const [solPrice, setSolPrice] = useState(138);

  const twitterScriptLoaded = useRef(false);
  const subscribedTokens = useRef<Set<string>>(new Set());
  const wsRef = useRef<WebSocket | null>(null);
  const devAddresses = useRef<Map<string, string>>(new Map());
  const tradeUpdateQueue = useRef<
    Map<string, { marketCapSol: number; timestamp: number; devSold?: boolean }>
  >(new Map());
  const isMountedRef = useRef(false);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const processingQueue = useRef(false);
  const updateScheduled = useRef(false);

  const scheduleProcessTradeUpdates = useCallback(() => {
    if (!isMountedRef.current) return;
    if (updateScheduled.current) return;
    updateScheduled.current = true;

    setTimeout(() => {
      updateScheduled.current = false;
      if (!isMountedRef.current) return;
      if (processingQueue.current) return;
      if (tradeUpdateQueue.current.size === 0) return;

      processingQueue.current = true;
      const updates = new Map(tradeUpdateQueue.current);
      tradeUpdateQueue.current.clear();

      setTokens((prev) => {
        if (prev.length === 0) {
          processingQueue.current = false;
          return prev;
        }

        const currentMints = new Set(prev.map((t) => t.mint));

        const nextTokens = prev.map((token) => {
          if (!currentMints.has(token.mint)) return token;
          const update = updates.get(token.mint);
          if (update) {
            return {
              ...token,
              marketCapSol: update.marketCapSol,
              lastTradeTime: update.timestamp,
              devSold:
                update.devSold !== undefined ? update.devSold : token.devSold,
            };
          }
          return token;
        });

        processingQueue.current = false;
        return nextTokens;
      });
    }, 0);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // SOL price fetcher
  useEffect(() => {
    let priceInterval: ReturnType<typeof setInterval> | null = null;
    let destroyed = false;

    const fetchSolPrice = async () => {
      if (destroyed || !isMountedRef.current) return;

      try {
        const response = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd",
          {
            headers: { Accept: "application/json" },
          }
        );
        if (destroyed || !isMountedRef.current) return;

        if (response.ok) {
          const data = await response.json();
          if (data.solana?.usd) {
            setSolPrice(data.solana.usd);
            return;
          }
        }
      } catch {
        // silent
      }

      try {
        const coinbaseResponse = await fetch(
          "https://api.coinbase.com/v2/exchange-rates?currency=SOL"
        );
        if (destroyed || !isMountedRef.current) return;

        if (coinbaseResponse.ok) {
          const coinbaseData = await coinbaseResponse.json();
          if (coinbaseData.data?.rates?.USD) {
            setSolPrice(parseFloat(coinbaseData.data.rates.USD));
            return;
          }
        }
      } catch {
        // silent
      }
    };

    fetchSolPrice();
    priceInterval = setInterval(fetchSolPrice, 30000);

    return () => {
      destroyed = true;
      if (priceInterval) clearInterval(priceInterval);
    };
  }, []);

  // Twitter script loader (global)
  useEffect(() => {
    if (twitterScriptLoaded.current) return;

    const script = document.createElement("script");
    script.src = "https://platform.twitter.com/widgets.js";
    script.async = true;
    script.onload = () => {
      twitterScriptLoaded.current = true;
    };
    document.body.appendChild(script);
  }, []);

  // Cleanup old subscriptions when tokens change
  useEffect(() => {
    const currentMints = new Set(tokens.map((t) => t.mint));
    const oldMints = Array.from(subscribedTokens.current).filter(
      (mint) => !currentMints.has(mint)
    );

    if (
      oldMints.length > 0 &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN
    ) {
      wsRef.current.send(
        JSON.stringify({ method: "unsubscribeTokenTrade", keys: oldMints })
      );
      oldMints.forEach((mint) => {
        subscribedTokens.current.delete(mint);
        devAddresses.current.delete(mint);
        tradeUpdateQueue.current.delete(mint);
      });
    }
  }, [tokens]);

  // WebSocket connection
  useEffect(() => {
    let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
    let closed = false;

    const cleanupWs = () => {
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.onmessage = null;
        wsRef.current.onopen = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };

    const connect = () => {
      if (!isMountedRef.current || closed) return;

      try {
        const ws = new WebSocket("wss://pumpportal.fun/api/data");
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMountedRef.current || closed) {
            cleanupWs();
            return;
          }
          setIsConnected(true);
          setConnectionStatus("connected");
          ws.send(JSON.stringify({ method: "subscribeNewToken" }));
        };

        ws.onmessage = async (event) => {
          if (!isMountedRef.current || closed) return;

          try {
            const data = JSON.parse(event.data);
            if (data.message?.includes("subscribed")) return;

            // Handle new token creation
            if (data.txType === "create" && data.mint) {
              if (!data.timestamp) data.timestamp = Date.now();

              const devAddress = data.traderPublicKey;
              devAddresses.current.set(data.mint, devAddress);
              data.devAddress = devAddress;
              data.devSold = false;

              // Fetch metadata
              if (data.uri) {
                try {
                  const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(
                    data.uri
                  )}`;
                  const metadataResponse = await fetch(proxyUrl);
                  if (
                    metadataResponse.ok &&
                    isMountedRef.current &&
                    !closed
                  ) {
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
                } catch {
                  // ignore metadata errors
                }
              }

              // Fetch Twitter embed
              if (data.twitter && isMountedRef.current && !closed) {
                try {
                  const isTweet = data.twitter.includes("/status/");
                  if (isTweet) {
                    const oembedResponse = await fetch(
                      `https://publish.twitter.com/oembed?url=${encodeURIComponent(
                        data.twitter
                      )}&theme=dark&dnt=true`
                    );
                    if (oembedResponse.ok && isMountedRef.current && !closed) {
                      const oembedData = await oembedResponse.json();
                      data.twitterEmbedHtml = oembedData.html;
                      data.isValidTweet = true;
                    }
                  } else {
                    data.isValidTweet = false;
                  }
                } catch {
                  data.isValidTweet = false;
                }
              } else {
                data.isValidTweet = false;
              }

              // Add to state if valid
              if (data.isValidTweet && isMountedRef.current && !closed) {
                setTokens((prev) => {
                  if (prev.some((token) => token.mint === data.mint)) return prev;
                  const next = [data as TokenData, ...prev];
                  return next.slice(0, 30);
                });

                if (!subscribedTokens.current.has(data.mint)) {
                  subscribedTokens.current.add(data.mint);
                  if (
                    ws.readyState === WebSocket.OPEN &&
                    isMountedRef.current &&
                    !closed
                  ) {
                    ws.send(
                      JSON.stringify({
                        method: "subscribeTokenTrade",
                        keys: [data.mint],
                      })
                    );
                  }
                }
              }
            }

            // Handle trade updates
            if (
              (data.txType === "buy" || data.txType === "sell") &&
              data.mint &&
              data.marketCapSol !== undefined &&
              subscribedTokens.current.has(data.mint)
            ) {
              const updateData: {
                marketCapSol: number;
                timestamp: number;
                devSold?: boolean;
              } = {
                marketCapSol: data.marketCapSol,
                timestamp: Date.now(),
              };

              if (data.txType === "sell") {
                const devAddress = devAddresses.current.get(data.mint);
                if (devAddress && data.traderPublicKey === devAddress) {
                  updateData.devSold = true;
                }
              }

              if (tradeUpdateQueue.current.size > 1000) {
                tradeUpdateQueue.current.clear();
              }

              tradeUpdateQueue.current.set(data.mint, updateData);
              scheduleProcessTradeUpdates();
            }
          } catch {
            // swallow malformed messages
          }
        };

        ws.onerror = () => {
          if (!isMountedRef.current || closed) return;
          setConnectionStatus("Error occurred");
        };

        ws.onclose = () => {
          if (!isMountedRef.current || closed) return;

          setIsConnected(false);
          setConnectionStatus("Disconnected. Reconnecting...");
          subscribedTokens.current.clear();
          devAddresses.current.clear();
          tradeUpdateQueue.current.clear();

          reconnectTimeout = setTimeout(connect, 3000);
        };
      } catch {
        if (isMountedRef.current && !closed) {
          setConnectionStatus("Failed to connect");
        }
      }
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
      subscribedTokens.current.clear();
      devAddresses.current.clear();
      tradeUpdateQueue.current.clear();
      cleanupWs();
    };
  }, [scheduleProcessTradeUpdates]);

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMint(text);

    if (copiedTimeoutRef.current) {
      clearTimeout(copiedTimeoutRef.current);
    }

    copiedTimeoutRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setCopiedMint(null);
      }
      copiedTimeoutRef.current = null;
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (copiedTimeoutRef.current) {
        clearTimeout(copiedTimeoutRef.current);
        copiedTimeoutRef.current = null;
      }
    };
  }, []);

  const grouped = useMemo<(TokenData | GroupedToken)[]>(() => {
    const result: (TokenData | GroupedToken)[] = [];
    let i = 0;

    while (i < tokens.length) {
      const currentToken = tokens[i];

      if (!currentToken.twitter) {
        result.push(currentToken);
        i++;
        continue;
      }

      const groupTokens: TokenData[] = [currentToken];
      let j = i + 1;

      while (
        j < tokens.length &&
        tokens[j].twitter &&
        tokens[j].twitter === currentToken.twitter
      ) {
        groupTokens.push(tokens[j]);
        j++;
      }

      if (groupTokens.length > 1) {
        result.push({
          twitter: currentToken.twitter,
          twitterEmbedHtml: currentToken.twitterEmbedHtml,
          tokens: groupTokens,
        });
        i = j;
      } else {
        result.push(currentToken);
        i++;
      }
    }

    return result;
  }, [tokens]);

  const isGroupedToken = (
    item: TokenData | GroupedToken
  ): item is GroupedToken => (item as GroupedToken).tokens !== undefined;

  return (
    <div className="min-h-screen bg-[#000000] text-white">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
        * {
          font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display',
            'Inter', system-ui, sans-serif;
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
      `}</style>

      <div className="max-w-[2000px] mx-auto px-8 py-4">
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8 flex-wrap">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-[10px]">
              <div
                className={`w-[6px] h-[6px] rounded-full ${
                  isConnected ? "bg-[#30d158]" : "bg-[#ff453a]"
                }`}
              ></div>
              <span className="text-[13px] text-white/50 font-medium">
                {connectionStatus}
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-[10px]">
              <span className="text-[13px] text-white/50 font-medium tabular-nums">
                {tokens.length} tokens · {grouped.length} groups ·{" "}
                {subscribedTokens.current.size} subscriptions
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-[10px] bg-white/[0.04] border border-white/[0.08]">
              <span className="text-[13px] text-white/60 font-semibold tabular-nums">
                SOL ${solPrice.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {tokens.length === 0 ? (
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-[18px] p-16 text-center">
            <div className="text-[48px] mb-4 opacity-20">⏳</div>
            <h3 className="text-[17px] font-semibold text-white/70 mb-2 tracking-[-0.01em]">
              Waiting for tokens
            </h3>
            <p className="text-[14px] text-white/40 max-w-md mx-auto">
              Listening for new token launches with validated Twitter posts and
              monitoring real-time trades
            </p>
          </div>
        ) : (
          <div className="flex md:flex-row flex-col md:overflow-x-auto md:space-x-4 space-y-4 md:space-y-0 pb-4">
            {grouped.map((item, index) => {
              const key = isGroupedToken(item)
                ? `group-${item.twitter}-${item.tokens[0]?.mint}`
                : `single-${(item as TokenData).mint || (item as TokenData).signature}`;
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
                      solPrice={solPrice}
                    />
                  ) : (
                    <SingleTokenDisplay
                      token={item as TokenData}
                      onCopy={copyToClipboard}
                      solPrice={solPrice}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {copiedMint && (
        <div className="fixed bottom-8 right-8 animate-fadeIn">
          <div className="bg-white/[0.10] backdrop-blur-2xl border border-white/[0.15] rounded-[14px] px-5 py-3.5 shadow-2xl">
            <div className="flex items-center gap-2.5">
              <svg
                className="w-[18px] h-[18px] text-white/70"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="text-[14px] font-medium text-white/80">
                Copied to clipboard
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}