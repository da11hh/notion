import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertWorkspaceSchema, insertBoardSchema, insertListSchema, insertCardSchema, insertPageSchema, insertLabelSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Workspace routes
  app.post('/api/workspaces', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const workspaceData = insertWorkspaceSchema.parse({
        ...req.body,
        ownerId: userId
      });
      
      const workspace = await storage.createWorkspace(workspaceData);
      res.json(workspace);
    } catch (error) {
      console.error("Error creating workspace:", error);
      res.status(500).json({ message: "Failed to create workspace" });
    }
  });

  app.get('/api/workspaces', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const workspaces = await storage.getWorkspacesByUserId(userId);
      res.json(workspaces);
    } catch (error) {
      console.error("Error fetching workspaces:", error);
      res.status(500).json({ message: "Failed to fetch workspaces" });
    }
  });

  app.get('/api/workspaces/:id', isAuthenticated, async (req, res) => {
    try {
      const workspace = await storage.getWorkspaceById(req.params.id);
      if (!workspace) {
        return res.status(404).json({ message: "Workspace not found" });
      }
      res.json(workspace);
    } catch (error) {
      console.error("Error fetching workspace:", error);
      res.status(500).json({ message: "Failed to fetch workspace" });
    }
  });

  // Board routes
  app.post('/api/boards', isAuthenticated, async (req, res) => {
    try {
      const boardData = insertBoardSchema.parse(req.body);
      const board = await storage.createBoard(boardData);
      res.json(board);
    } catch (error) {
      console.error("Error creating board:", error);
      res.status(500).json({ message: "Failed to create board" });
    }
  });

  app.get('/api/workspaces/:workspaceId/boards', isAuthenticated, async (req, res) => {
    try {
      const boards = await storage.getBoardsByWorkspaceId(req.params.workspaceId);
      res.json(boards);
    } catch (error) {
      console.error("Error fetching boards:", error);
      res.status(500).json({ message: "Failed to fetch boards" });
    }
  });

  app.get('/api/boards/:id', isAuthenticated, async (req, res) => {
    try {
      const board = await storage.getBoardById(req.params.id);
      if (!board) {
        return res.status(404).json({ message: "Board not found" });
      }
      res.json(board);
    } catch (error) {
      console.error("Error fetching board:", error);
      res.status(500).json({ message: "Failed to fetch board" });
    }
  });

  app.put('/api/boards/:id', isAuthenticated, async (req, res) => {
    try {
      const updates = insertBoardSchema.partial().parse(req.body);
      const board = await storage.updateBoard(req.params.id, updates);
      res.json(board);
    } catch (error) {
      console.error("Error updating board:", error);
      res.status(500).json({ message: "Failed to update board" });
    }
  });

  app.delete('/api/boards/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteBoard(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting board:", error);
      res.status(500).json({ message: "Failed to delete board" });
    }
  });

  // List routes
  app.post('/api/lists', isAuthenticated, async (req, res) => {
    try {
      const listData = insertListSchema.parse(req.body);
      const list = await storage.createList(listData);
      res.json(list);
    } catch (error) {
      console.error("Error creating list:", error);
      res.status(500).json({ message: "Failed to create list" });
    }
  });

  app.get('/api/boards/:boardId/lists', isAuthenticated, async (req, res) => {
    try {
      const lists = await storage.getListsByBoardId(req.params.boardId);
      res.json(lists);
    } catch (error) {
      console.error("Error fetching lists:", error);
      res.status(500).json({ message: "Failed to fetch lists" });
    }
  });

  app.put('/api/lists/:id', isAuthenticated, async (req, res) => {
    try {
      const updates = insertListSchema.partial().parse(req.body);
      const list = await storage.updateList(req.params.id, updates);
      res.json(list);
    } catch (error) {
      console.error("Error updating list:", error);
      res.status(500).json({ message: "Failed to update list" });
    }
  });

  app.delete('/api/lists/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteList(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting list:", error);
      res.status(500).json({ message: "Failed to delete list" });
    }
  });

  // Card routes
  app.post('/api/cards', isAuthenticated, async (req, res) => {
    try {
      const cardData = insertCardSchema.parse(req.body);
      const card = await storage.createCard(cardData);
      res.json(card);
    } catch (error) {
      console.error("Error creating card:", error);
      res.status(500).json({ message: "Failed to create card" });
    }
  });

  app.get('/api/lists/:listId/cards', isAuthenticated, async (req, res) => {
    try {
      const cards = await storage.getCardsByListId(req.params.listId);
      res.json(cards);
    } catch (error) {
      console.error("Error fetching cards:", error);
      res.status(500).json({ message: "Failed to fetch cards" });
    }
  });

  app.put('/api/cards/:id', isAuthenticated, async (req, res) => {
    try {
      const updates = insertCardSchema.partial().parse(req.body);
      const card = await storage.updateCard(req.params.id, updates);
      res.json(card);
    } catch (error) {
      console.error("Error updating card:", error);
      res.status(500).json({ message: "Failed to update card" });
    }
  });

  app.delete('/api/cards/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteCard(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting card:", error);
      res.status(500).json({ message: "Failed to delete card" });
    }
  });

  // Label routes
  app.post('/api/labels', isAuthenticated, async (req, res) => {
    try {
      const labelData = insertLabelSchema.parse(req.body);
      const label = await storage.createLabel(labelData);
      res.json(label);
    } catch (error) {
      console.error("Error creating label:", error);
      res.status(500).json({ message: "Failed to create label" });
    }
  });

  app.get('/api/boards/:boardId/labels', isAuthenticated, async (req, res) => {
    try {
      const labels = await storage.getLabelsByBoardId(req.params.boardId);
      res.json(labels);
    } catch (error) {
      console.error("Error fetching labels:", error);
      res.status(500).json({ message: "Failed to fetch labels" });
    }
  });

  // Page routes
  app.post('/api/pages', isAuthenticated, async (req, res) => {
    try {
      const pageData = insertPageSchema.parse(req.body);
      const page = await storage.createPage(pageData);
      res.json(page);
    } catch (error) {
      console.error("Error creating page:", error);
      res.status(500).json({ message: "Failed to create page" });
    }
  });

  app.get('/api/workspaces/:workspaceId/pages', isAuthenticated, async (req, res) => {
    try {
      const pages = await storage.getPagesByWorkspaceId(req.params.workspaceId);
      res.json(pages);
    } catch (error) {
      console.error("Error fetching pages:", error);
      res.status(500).json({ message: "Failed to fetch pages" });
    }
  });

  app.get('/api/pages/:id', isAuthenticated, async (req, res) => {
    try {
      const page = await storage.getPageById(req.params.id);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      res.json(page);
    } catch (error) {
      console.error("Error fetching page:", error);
      res.status(500).json({ message: "Failed to fetch page" });
    }
  });

  app.put('/api/pages/:id', isAuthenticated, async (req, res) => {
    try {
      const updates = insertPageSchema.partial().parse(req.body);
      const page = await storage.updatePage(req.params.id, updates);
      res.json(page);
    } catch (error) {
      console.error("Error updating page:", error);
      res.status(500).json({ message: "Failed to update page" });
    }
  });

  app.delete('/api/pages/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deletePage(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting page:", error);
      res.status(500).json({ message: "Failed to delete page" });
    }
  });

  // Search route
  app.get('/api/search', isAuthenticated, async (req, res) => {
    try {
      const { workspaceId, q } = req.query;
      
      if (!workspaceId || !q) {
        return res.status(400).json({ message: "workspaceId and q parameters are required" });
      }

      const results = await storage.searchBoardsAndPages(workspaceId as string, q as string);
      res.json(results);
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to search" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
