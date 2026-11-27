import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { satisfactionFeedbacks, supportTickets, users } from './schema.ts';

export async function getTicketsForUser(uid: string) {
  try {
    return await db
      .select({
        id: supportTickets.id,
        ticketNumber: supportTickets.ticketNumber,
        title: supportTickets.title,
        category: supportTickets.category,
        priority: supportTickets.priority,
        status: supportTickets.status,
        requesterName: supportTickets.requesterName,
        requesterEmail: supportTickets.requesterEmail,
        requesterOffice: supportTickets.requesterOffice,
        description: supportTickets.description,
        resolutionNotes: supportTickets.resolutionNotes,
        createdAt: supportTickets.createdAt,
        updatedAt: supportTickets.updatedAt,
      })
      .from(supportTickets)
      .innerJoin(users, eq(supportTickets.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(supportTickets.createdAt));
  } catch (error) {
    console.error('Database ticket query failed:', error);
    throw new Error('Failed to load support tickets.', { cause: error });
  }
}

export async function createTicketRecord(input: {
  userId: number;
  ticketNumber: string;
  title: string;
  category: string;
  priority: string;
  requesterName: string;
  requesterEmail: string;
  requesterOffice: string;
  description: string;
}) {
  try {
    const inserted = await db
      .insert(supportTickets)
      .values({
        userId: input.userId,
        ticketNumber: input.ticketNumber,
        title: input.title,
        category: input.category,
        priority: input.priority,
        status: 'Open',
        requesterName: input.requesterName,
        requesterEmail: input.requesterEmail,
        requesterOffice: input.requesterOffice,
        description: input.description,
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database ticket insert failed:', error);
    throw new Error('Failed to create support ticket.', { cause: error });
  }
}

export async function getFeedbacksForUser(uid: string) {
  try {
    return await db
      .select({
        id: satisfactionFeedbacks.id,
        clientName: satisfactionFeedbacks.clientName,
        clientEmail: satisfactionFeedbacks.clientEmail,
        clientOffice: satisfactionFeedbacks.clientOffice,
        clientType: satisfactionFeedbacks.clientType,
        serviceAvailed: satisfactionFeedbacks.serviceAvailed,
        dateAvailed: satisfactionFeedbacks.dateAvailed,
        overallRating: satisfactionFeedbacks.overallRating,
        comments: satisfactionFeedbacks.comments,
        submittedAt: satisfactionFeedbacks.submittedAt,
      })
      .from(satisfactionFeedbacks)
      .innerJoin(users, eq(satisfactionFeedbacks.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(satisfactionFeedbacks.submittedAt));
  } catch (error) {
    console.error('Database feedback query failed:', error);
    throw new Error('Failed to load satisfaction feedbacks.', { cause: error });
  }
}

export async function createFeedbackRecord(input: {
  userId: number;
  clientName?: string;
  clientEmail?: string;
  clientOffice?: string;
  clientType?: string;
  serviceAvailed: string;
  dateAvailed: string;
  overallRating: number;
  comments?: string;
}) {
  try {
    const inserted = await db
      .insert(satisfactionFeedbacks)
      .values({
        userId: input.userId,
        clientName: input.clientName,
        clientEmail: input.clientEmail,
        clientOffice: input.clientOffice,
        clientType: input.clientType,
        serviceAvailed: input.serviceAvailed,
        dateAvailed: input.dateAvailed,
        overallRating: input.overallRating,
        comments: input.comments,
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database feedback insert failed:', error);
    throw new Error('Failed to save satisfaction feedback.', { cause: error });
  }
}
