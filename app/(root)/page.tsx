import { headers } from "next/headers";
import Link from "next/link";
import TradingViewWidget from "@/components/TradingViewWidget";
import {
    HEATMAP_WIDGET_CONFIG,
    MARKET_DATA_WIDGET_CONFIG,
    MARKET_OVERVIEW_WIDGET_CONFIG,
    TOP_STORIES_WIDGET_CONFIG
} from "@/lib/constants";
import { auth } from "@/lib/better-auth/auth";
import { getFormattedTodayDate } from "@/lib/utils";
import { getWatchlistSymbolsByEmail } from "@/lib/actions/watchlist.actions";

const Home = async () => {
    const scriptUrl = `https://s3.tradingview.com/external-embedding/embed-widget-`;

    const session = await auth.api.getSession({ headers: await headers() });
    const userEmail = session?.user?.email ?? "";
    const firstName = session?.user?.name?.split(" ")[0] ?? "there";
    const watchlistSymbols = userEmail ? await getWatchlistSymbolsByEmail(userEmail) : [];

    return (
        <div className="flex min-h-screen home-wrapper">
            <section className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between w-full">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-100">
                        Welcome back, {firstName}
                    </h1>
                    <p className="text-gray-500">{getFormattedTodayDate()}</p>
                </div>
                <Link href="/watchlist" className="footer-link text-sm">
                    {watchlistSymbols.length > 0
                        ? `You're tracking ${watchlistSymbols.length} stock${watchlistSymbols.length > 1 ? "s" : ""} → view watchlist`
                        : "Build your watchlist →"}
                </Link>
            </section>

            <section className="grid w-full gap-8 home-section">
              <div className="md:col-span-1 xl:col-span-1">
                  <TradingViewWidget
                    title="Market Overview"
                    scriptUrl={`${scriptUrl}market-overview.js`}
                    config={MARKET_OVERVIEW_WIDGET_CONFIG}
                    className="custom-chart"
                    height={600}
                  />
              </div>
              <div className="md:col-span-1 xl:col-span-2">
                  <TradingViewWidget
                      title="Stock Heatmap"
                      scriptUrl={`${scriptUrl}stock-heatmap.js`}
                      config={HEATMAP_WIDGET_CONFIG}
                      height={600}
                  />
              </div>
          </section>
            <section className="grid w-full gap-8 home-section">
                <div className="h-full md:col-span-1 xl:col-span-1">
                    <TradingViewWidget
                        title="Top Stories"
                        scriptUrl={`${scriptUrl}timeline.js`}
                        config={TOP_STORIES_WIDGET_CONFIG}
                        height={600}
                    />
                </div>
                <div className="h-full md:col-span-1 xl:col-span-2">
                    <TradingViewWidget
                        title="Market Quotes"
                        scriptUrl={`${scriptUrl}market-quotes.js`}
                        config={MARKET_DATA_WIDGET_CONFIG}
                        height={600}
                    />
                </div>
            </section>
        </div>
    )
}

export default Home;