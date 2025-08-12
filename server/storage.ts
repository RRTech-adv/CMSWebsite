import { type Page, type InsertPage, type Link, type InsertLink, type Media, type InsertMedia, type Generation, type InsertGeneration, type User, type InsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Page methods
  getPages(): Promise<Page[]>;
  getPage(id: string): Promise<Page | undefined>;
  createPage(page: InsertPage): Promise<Page>;
  updatePage(id: string, updates: Partial<InsertPage>): Promise<Page | undefined>;
  deletePage(id: string): Promise<boolean>;
  getPagesByState(state: string): Promise<Page[]>;

  // Link methods
  getLinks(): Promise<Link[]>;
  getLinksByPage(pageId: string): Promise<Link[]>;
  createLink(link: InsertLink): Promise<Link>;
  deleteLink(id: string): Promise<boolean>;

  // Media methods
  getMedia(): Promise<Media[]>;
  getMediaItem(id: string): Promise<Media | undefined>;
  createMedia(media: InsertMedia): Promise<Media>;
  deleteMedia(id: string): Promise<boolean>;
  searchMedia(query: string): Promise<Media[]>;

  // Generation methods
  getGenerations(): Promise<Generation[]>;
  getGeneration(id: string): Promise<Generation | undefined>;
  createGeneration(generation: InsertGeneration): Promise<Generation>;
  updateGeneration(id: string, updates: Partial<InsertGeneration>): Promise<Generation | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private pages: Map<string, Page> = new Map();
  private links: Map<string, Link> = new Map();
  private mediaItems: Map<string, Media> = new Map();
  private generations: Map<string, Generation> = new Map();

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Page methods
  async getPages(): Promise<Page[]> {
    return Array.from(this.pages.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getPage(id: string): Promise<Page | undefined> {
    return this.pages.get(id);
  }

  async createPage(insertPage: InsertPage): Promise<Page> {
    const id = randomUUID();
    const now = new Date();
    const page: Page = {
      ...insertPage,
      id,
      createdAt: now,
      state: insertPage.state || 'Draft',
      publishAt: insertPage.publishAt || null,
      expireAt: insertPage.expireAt || null,
      thumbnail: insertPage.thumbnail || null,
      pageType: insertPage.pageType || 'custom',
    };
    this.pages.set(id, page);
    return page;
  }

  async updatePage(id: string, updates: Partial<InsertPage>): Promise<Page | undefined> {
    const existing = this.pages.get(id);
    if (!existing) return undefined;
    
    const updated: Page = { ...existing, ...updates };
    this.pages.set(id, updated);
    return updated;
  }

  async deletePage(id: string): Promise<boolean> {
    // Also delete associated links
    const linksToDelete = Array.from(this.links.values()).filter(
      link => link.fromPageId === id || link.toPageId === id
    );
    linksToDelete.forEach(link => this.links.delete(link.id));
    
    return this.pages.delete(id);
  }

  async getPagesByState(state: string): Promise<Page[]> {
    return Array.from(this.pages.values()).filter(page => page.state === state);
  }

  // Link methods
  async getLinks(): Promise<Link[]> {
    return Array.from(this.links.values());
  }

  async getLinksByPage(pageId: string): Promise<Link[]> {
    return Array.from(this.links.values()).filter(
      link => link.fromPageId === pageId || link.toPageId === pageId
    );
  }

  async createLink(insertLink: InsertLink): Promise<Link> {
    const id = randomUUID();
    const now = new Date();
    const link: Link = {
      ...insertLink,
      id,
      createdAt: now,
      fromElementId: insertLink.fromElementId || null,
    };
    this.links.set(id, link);
    return link;
  }

  async deleteLink(id: string): Promise<boolean> {
    return this.links.delete(id);
  }

  // Media methods
  async getMedia(): Promise<Media[]> {
    return Array.from(this.mediaItems.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getMediaItem(id: string): Promise<Media | undefined> {
    return this.mediaItems.get(id);
  }

  async createMedia(insertMedia: InsertMedia): Promise<Media> {
    const id = randomUUID();
    const now = new Date();
    const media: Media = {
      ...insertMedia,
      id,
      createdAt: now,
      tags: Array.isArray(insertMedia.tags) ? insertMedia.tags : [],
    };
    this.mediaItems.set(id, media);
    return media;
  }

  async deleteMedia(id: string): Promise<boolean> {
    return this.mediaItems.delete(id);
  }

  async searchMedia(query: string): Promise<Media[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.mediaItems.values()).filter(media =>
      media.filename.toLowerCase().includes(lowercaseQuery) ||
      media.originalName.toLowerCase().includes(lowercaseQuery) ||
      (media.tags && media.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery)))
    );
  }

  // Generation methods
  async getGenerations(): Promise<Generation[]> {
    return Array.from(this.generations.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getGeneration(id: string): Promise<Generation | undefined> {
    return this.generations.get(id);
  }

  async createGeneration(insertGeneration: InsertGeneration): Promise<Generation> {
    const id = randomUUID();
    const now = new Date();
    const generation: Generation = {
      ...insertGeneration,
      id,
      createdAt: now,
      status: insertGeneration.status || 'processing',
      duration: insertGeneration.duration || null,
      pageId: insertGeneration.pageId || null,
    };
    this.generations.set(id, generation);
    return generation;
  }

  async updateGeneration(id: string, updates: Partial<InsertGeneration>): Promise<Generation | undefined> {
    const existing = this.generations.get(id);
    if (!existing) return undefined;
    
    const updated: Generation = { ...existing, ...updates };
    this.generations.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
