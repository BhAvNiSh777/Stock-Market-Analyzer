'use server';

import { connectToDatabase } from '@/database/mongoose';
import { Watchlist } from '@/database/models/watchlist.model';
import { getQuote, getProfile, getFinancials } from '@/lib/actions/finnhub.actions';
import { getUserIdByEmail } from '@/lib/actions/user.actions';
import { formatMarketCapValue, formatPrice, formatChangePercent } from '@/lib/utils';
import { revalidatePath } from 'next/cache';

export async function getWatchlistSymbolsByEmail(email: string): Promise<string[]> {
  if (!email) return [];

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return [];

    const items = await Watchlist.find({ userId }, { symbol: 1 }).lean();
    return items.map((i) => String(i.symbol));
  } catch (err) {
    console.error('getWatchlistSymbolsByEmail error:', err);
    return [];
  }
}

export async function isSymbolInWatchlist(email: string, symbol: string): Promise<boolean> {
  if (!email || !symbol) return false;

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return false;

    const item = await Watchlist.findOne({ userId, symbol: symbol.toUpperCase() }).lean();
    return !!item;
  } catch (err) {
    console.error('isSymbolInWatchlist error:', err);
    return false;
  }
}

export async function addToWatchlist(
  email: string,
  symbol: string,
  company: string
): Promise<{ success: boolean; error?: string }> {
  if (!email) return { success: false, error: 'You must be signed in.' };
  if (!symbol) return { success: false, error: 'A stock symbol is required.' };

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return { success: false, error: 'User not found.' };

    await Watchlist.updateOne(
      { userId, symbol: symbol.toUpperCase() },
      {
        $setOnInsert: {
          userId,
          symbol: symbol.toUpperCase(),
          company: company || symbol.toUpperCase(),
          addedAt: new Date(),
        },
      },
      { upsert: true }
    );

    revalidatePath('/watchlist');
    return { success: true };
  } catch (err) {
    console.error('addToWatchlist error:', err);
    return { success: false, error: 'Failed to add to watchlist.' };
  }
}

export async function removeFromWatchlist(
  email: string,
  symbol: string
): Promise<{ success: boolean; error?: string }> {
  if (!email) return { success: false, error: 'You must be signed in.' };
  if (!symbol) return { success: false, error: 'A stock symbol is required.' };

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return { success: false, error: 'User not found.' };

    await Watchlist.deleteOne({ userId, symbol: symbol.toUpperCase() });

    revalidatePath('/watchlist');
    return { success: true };
  } catch (err) {
    console.error('removeFromWatchlist error:', err);
    return { success: false, error: 'Failed to remove from watchlist.' };
  }
}

// Fetch a user's watchlist enriched with live price, market cap and P/E data.
export async function getWatchlistWithData(email: string): Promise<StockWithData[]> {
  if (!email) return [];

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return [];

    const items = await Watchlist.find({ userId }).sort({ addedAt: -1 }).lean();
    if (items.length === 0) return [];

    const enriched = await Promise.all(
      items.map(async (item): Promise<StockWithData> => {
        const symbol = String(item.symbol);
        const [quote, profile, financials] = await Promise.all([
          getQuote(symbol),
          getProfile(symbol),
          getFinancials(symbol),
        ]);

        const currentPrice = quote?.c ?? undefined;
        const changePercent = quote?.dp ?? undefined;
        const marketCap = profile?.marketCapitalization
          ? formatMarketCapValue(profile.marketCapitalization * 1_000_000)
          : undefined;
        const peRatio = financials?.metric?.peBasicExclExtraTTM
          ? financials.metric.peBasicExclExtraTTM.toFixed(2)
          : undefined;

        return {
          userId,
          symbol,
          company: String(item.company || symbol),
          addedAt: item.addedAt as Date,
          currentPrice,
          changePercent,
          priceFormatted: currentPrice !== undefined ? formatPrice(currentPrice) : 'N/A',
          changeFormatted: changePercent !== undefined ? formatChangePercent(changePercent) : 'N/A',
          marketCap: marketCap || 'N/A',
          peRatio: peRatio || 'N/A',
        };
      })
    );

    return enriched;
  } catch (err) {
    console.error('getWatchlistWithData error:', err);
    return [];
  }
}
