'use server';

import {connectToDatabase} from "@/database/mongoose";

// Resolve a Better Auth user's internal id from their email.
// Better Auth stores users in the "user" collection.
export const getUserIdByEmail = async (email: string): Promise<string | null> => {
    if (!email) return null;

    try {
        const mongoose = await connectToDatabase();
        const db = mongoose.connection.db;
        if (!db) throw new Error('Mongoose connection not connected');

        const user = await db.collection('user').findOne<{ _id?: unknown; id?: string; email?: string }>({ email });
        if (!user) return null;

        return (user.id as string) || String(user._id || '') || null;
    } catch (e) {
        console.error('getUserIdByEmail error:', e);
        return null;
    }
}

export const getAllUsersForNewsEmail = async () => {
    try {
        const mongoose = await connectToDatabase();
        const db = mongoose.connection.db;
        if(!db) throw new Error('Mongoose connection not connected');

        const users = await db.collection('user').find(
            { email: { $exists: true, $ne: null }},
            { projection: { _id: 1, id: 1, email: 1, name: 1, country:1 }}
        ).toArray();

        return users.filter((user) => user.email && user.name).map((user) => ({
            id: user.id || user._id?.toString() || '',
            email: user.email,
            name: user.name
        }))
    } catch (e) {
        console.error('Error fetching users for news email:', e)
        return []
    }
}