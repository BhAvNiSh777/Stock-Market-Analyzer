'use server';

import { connectToDatabase } from '@/database/mongoose';
import { AlertModel } from '@/database/models/alert.model';
import { getUserIdByEmail } from '@/lib/actions/user.actions';
import { getQuote } from '@/lib/actions/finnhub.actions';
import { revalidatePath } from 'next/cache';

export async function getAlertsByEmail(email: string): Promise<Alert[]> {
  if (!email) return [];

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return [];

    const items = await AlertModel.find({ userId }).sort({ createdAt: -1 }).lean();
    if (items.length === 0) return [];

    const withPrices = await Promise.all(
      items.map(async (item): Promise<Alert> => {
        const quote = await getQuote(String(item.symbol));
        return {
          id: String(item._id),
          symbol: String(item.symbol),
          company: String(item.company),
          alertName: String(item.alertName),
          currentPrice: quote?.c ?? 0,
          alertType: item.alertType as 'upper' | 'lower',
          threshold: Number(item.threshold),
          changePercent: quote?.dp ?? undefined,
        };
      })
    );

    return withPrices;
  } catch (err) {
    console.error('getAlertsByEmail error:', err);
    return [];
  }
}

export async function createAlert(
  email: string,
  data: AlertData
): Promise<{ success: boolean; error?: string }> {
  if (!email) return { success: false, error: 'You must be signed in.' };
  if (!data?.symbol || !data?.alertName || !data?.threshold) {
    return { success: false, error: 'Please fill in all required fields.' };
  }

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return { success: false, error: 'User not found.' };

    await AlertModel.create({
      userId,
      symbol: data.symbol.toUpperCase(),
      company: data.company || data.symbol.toUpperCase(),
      alertName: data.alertName,
      alertType: data.alertType,
      threshold: Number(data.threshold),
    });

    revalidatePath('/watchlist');
    return { success: true };
  } catch (err) {
    console.error('createAlert error:', err);
    return { success: false, error: 'Failed to create alert.' };
  }
}

export async function updateAlert(
  email: string,
  alertId: string,
  data: AlertData
): Promise<{ success: boolean; error?: string }> {
  if (!email) return { success: false, error: 'You must be signed in.' };
  if (!alertId) return { success: false, error: 'Alert not found.' };

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return { success: false, error: 'User not found.' };

    const result = await AlertModel.updateOne(
      { _id: alertId, userId },
      {
        $set: {
          symbol: data.symbol.toUpperCase(),
          company: data.company || data.symbol.toUpperCase(),
          alertName: data.alertName,
          alertType: data.alertType,
          threshold: Number(data.threshold),
        },
      }
    );

    if (result.matchedCount === 0) {
      return { success: false, error: 'Alert not found or not owned by you.' };
    }

    revalidatePath('/watchlist');
    return { success: true };
  } catch (err) {
    console.error('updateAlert error:', err);
    return { success: false, error: 'Failed to update alert.' };
  }
}

export async function deleteAlert(
  email: string,
  alertId: string
): Promise<{ success: boolean; error?: string }> {
  if (!email) return { success: false, error: 'You must be signed in.' };
  if (!alertId) return { success: false, error: 'Alert not found.' };

  try {
    await connectToDatabase();
    const userId = await getUserIdByEmail(email);
    if (!userId) return { success: false, error: 'User not found.' };

    await AlertModel.deleteOne({ _id: alertId, userId });

    revalidatePath('/watchlist');
    return { success: true };
  } catch (err) {
    console.error('deleteAlert error:', err);
    return { success: false, error: 'Failed to delete alert.' };
  }
}
