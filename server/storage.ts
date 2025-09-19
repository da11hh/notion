import {
  users,
  workspaces,
  boards,
  lists,
  cards,
  labels,
  cardLabels,
  pages,
  type User,
  type UpsertUser,
  type Workspace,
  type InsertWorkspace,
  type Board,
  type InsertBoard,
  type List,
  type InsertList,
  type Card,
  type InsertCard,
  type Label,
  type InsertLabel,
  type Page,
  type InsertPage,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Workspace operations
  createWorkspace(workspace: InsertWorkspace): Promise<Workspace>;
  getWorkspacesByUserId(userId: string): Promise<Workspace[]>;
  getWorkspaceById(id: string): Promise<Workspace | undefined>;
  
  // Board operations
  createBoard(board: InsertBoard): Promise<Board>;
  getBoardsByWorkspaceId(workspaceId: string): Promise<Board[]>;
  getBoardById(id: string): Promise<Board | undefined>;
  updateBoard(id: string, updates: Partial<InsertBoard>): Promise<Board>;
  deleteBoard(id: string): Promise<void>;
  
  // List operations
  createList(list: InsertList): Promise<List>;
  getListsByBoardId(boardId: string): Promise<List[]>;
  updateList(id: string, updates: Partial<InsertList>): Promise<List>;
  deleteList(id: string): Promise<void>;
  
  // Card operations
  createCard(card: InsertCard): Promise<Card>;
  getCardsByListId(listId: string): Promise<Card[]>;
  updateCard(id: string, updates: Partial<InsertCard>): Promise<Card>;
  deleteCard(id: string): Promise<void>;
  
  // Label operations
  createLabel(label: InsertLabel): Promise<Label>;
  getLabelsByBoardId(boardId: string): Promise<Label[]>;
  
  // Page operations
  createPage(page: InsertPage): Promise<Page>;
  getPagesByWorkspaceId(workspaceId: string): Promise<Page[]>;
  getPageById(id: string): Promise<Page | undefined>;
  updatePage(id: string, updates: Partial<InsertPage>): Promise<Page>;
  deletePage(id: string): Promise<void>;
  
  // Search operations
  searchBoardsAndPages(workspaceId: string, query: string): Promise<{ boards: Board[], pages: Page[] }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Workspace operations
  async createWorkspace(workspace: InsertWorkspace): Promise<Workspace> {
    const [newWorkspace] = await db.insert(workspaces).values(workspace).returning();
    return newWorkspace;
  }

  async getWorkspacesByUserId(userId: string): Promise<Workspace[]> {
    return await db.select().from(workspaces).where(eq(workspaces.ownerId, userId)).orderBy(desc(workspaces.createdAt));
  }

  async getWorkspaceById(id: string): Promise<Workspace | undefined> {
    const [workspace] = await db.select().from(workspaces).where(eq(workspaces.id, id));
    return workspace;
  }

  // Board operations
  async createBoard(board: InsertBoard): Promise<Board> {
    const [newBoard] = await db.insert(boards).values(board).returning();
    return newBoard;
  }

  async getBoardsByWorkspaceId(workspaceId: string): Promise<Board[]> {
    return await db.select().from(boards).where(eq(boards.workspaceId, workspaceId)).orderBy(desc(boards.createdAt));
  }

  async getBoardById(id: string): Promise<Board | undefined> {
    const [board] = await db.select().from(boards).where(eq(boards.id, id));
    return board;
  }

  async updateBoard(id: string, updates: Partial<InsertBoard>): Promise<Board> {
    const [updatedBoard] = await db
      .update(boards)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(boards.id, id))
      .returning();
    return updatedBoard;
  }

  async deleteBoard(id: string): Promise<void> {
    await db.delete(boards).where(eq(boards.id, id));
  }

  // List operations
  async createList(list: InsertList): Promise<List> {
    const [newList] = await db.insert(lists).values(list).returning();
    return newList;
  }

  async getListsByBoardId(boardId: string): Promise<List[]> {
    return await db.select().from(lists).where(eq(lists.boardId, boardId)).orderBy(asc(lists.position));
  }

  async updateList(id: string, updates: Partial<InsertList>): Promise<List> {
    const [updatedList] = await db
      .update(lists)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(lists.id, id))
      .returning();
    return updatedList;
  }

  async deleteList(id: string): Promise<void> {
    await db.delete(lists).where(eq(lists.id, id));
  }

  // Card operations
  async createCard(card: InsertCard): Promise<Card> {
    const [newCard] = await db.insert(cards).values(card).returning();
    return newCard;
  }

  async getCardsByListId(listId: string): Promise<Card[]> {
    return await db.select().from(cards).where(eq(cards.listId, listId)).orderBy(asc(cards.position));
  }

  async updateCard(id: string, updates: Partial<InsertCard>): Promise<Card> {
    const [updatedCard] = await db
      .update(cards)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(cards.id, id))
      .returning();
    return updatedCard;
  }

  async deleteCard(id: string): Promise<void> {
    await db.delete(cards).where(eq(cards.id, id));
  }

  // Label operations
  async createLabel(label: InsertLabel): Promise<Label> {
    const [newLabel] = await db.insert(labels).values(label).returning();
    return newLabel;
  }

  async getLabelsByBoardId(boardId: string): Promise<Label[]> {
    return await db.select().from(labels).where(eq(labels.boardId, boardId));
  }

  // Page operations
  async createPage(page: InsertPage): Promise<Page> {
    const [newPage] = await db.insert(pages).values(page).returning();
    return newPage;
  }

  async getPagesByWorkspaceId(workspaceId: string): Promise<Page[]> {
    return await db.select().from(pages).where(eq(pages.workspaceId, workspaceId)).orderBy(asc(pages.position));
  }

  async getPageById(id: string): Promise<Page | undefined> {
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page;
  }

  async updatePage(id: string, updates: Partial<InsertPage>): Promise<Page> {
    const [updatedPage] = await db
      .update(pages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(pages.id, id))
      .returning();
    return updatedPage;
  }

  async deletePage(id: string): Promise<void> {
    await db.delete(pages).where(eq(pages.id, id));
  }

  // Search operations
  async searchBoardsAndPages(workspaceId: string, query: string): Promise<{ boards: Board[], pages: Page[] }> {
    const boardResults = await db.select().from(boards)
      .where(eq(boards.workspaceId, workspaceId))
      .orderBy(desc(boards.createdAt));
    
    const pageResults = await db.select().from(pages)
      .where(eq(pages.workspaceId, workspaceId))
      .orderBy(asc(pages.position));

    const filteredBoards = boardResults.filter(board => 
      board.title.toLowerCase().includes(query.toLowerCase()) ||
      (board.description && board.description.toLowerCase().includes(query.toLowerCase()))
    );

    const filteredPages = pageResults.filter(page =>
      page.title.toLowerCase().includes(query.toLowerCase())
    );

    return {
      boards: filteredBoards,
      pages: filteredPages
    };
  }
}

export const storage = new DatabaseStorage();
