import { headers } from "next/headers";
import Image from "next/image";
import { auth } from "@/lib/better-auth/auth";
import { getWatchlistWithData } from "@/lib/actions/watchlist.actions";
import { getAlertsByEmail } from "@/lib/actions/alert.actions";
import { getNews } from "@/lib/actions/finnhub.actions";
import WatchlistTable from "@/components/WatchlistTable";
import WatchlistNews from "@/components/WatchlistNews";
import AlertList from "@/components/AlertList";
import AddAlertButton from "@/components/AddAlertButton";
import SearchCommand from "@/components/SearchCommand";

export default async function WatchlistPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const userEmail = session?.user?.email ?? "";

  const watchlist = await getWatchlistWithData(userEmail);
  const symbols = watchlist.map((s) => s.symbol);

  const [alerts, news] = await Promise.all([
    getAlertsByEmail(userEmail),
    getNews(symbols).catch((err) => {
      console.error('Failed to load watchlist news:', err);
      return [] as MarketNewsArticle[];
    }),
  ]);

  if (watchlist.length === 0) {
    return (
      <div className="watchlist-empty-container">
        <div className="watchlist-empty">
          <Image
            src="/assets/icons/star.svg"
            alt=""
            width={64}
            height={64}
            className="watchlist-star"
          />
          <h2 className="empty-title">Your watchlist is empty</h2>
          <p className="empty-description">
            Search for a stock and add it to your watchlist to track its price, get alerts,
            and see relevant news right here.
          </p>
          <SearchCommand renderAs="button" label="Search stocks" initialStocks={[]} />
        </div>
      </div>
    );
  }

  return (
    <div className="watchlist-container">
      <div className="watchlist">
        <div className="flex items-center justify-between mb-2">
          <h2 className="watchlist-title">Your Watchlist</h2>
        </div>
        <WatchlistTable watchlist={watchlist} userEmail={userEmail} />

        <div>
          <h3 className="watchlist-title mb-4">Latest News</h3>
          <WatchlistNews news={news} />
        </div>
      </div>

      <div className="watchlist-alerts">
        <div className="flex items-center justify-between w-full">
          <AddAlertButton userEmail={userEmail} watchlist={watchlist} />
        </div>
        <AlertList alertData={alerts} userEmail={userEmail} />
      </div>
    </div>
  );
}
