import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPageSchema, insertLinkSchema, insertMediaSchema, insertGenerationSchema, type InsertPage } from "@shared/schema";
import { generatePageWithAI, generatePageThumbnail } from "./services/gemini";
import { exportSite } from "./services/export";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Pages routes
  app.get('/api/pages', async (req, res) => {
    try {
      const pages = await storage.getPages();
      res.json(pages);
    } catch (error) {
      console.error('Error fetching pages:', error);
      res.status(500).json({ error: 'Failed to fetch pages' });
    }
  });

  app.get('/api/pages/:id', async (req, res) => {
    try {
      const page = await storage.getPage(req.params.id);
      if (!page) {
        return res.status(404).json({ error: 'Page not found' });
      }
      res.json(page);
    } catch (error) {
      console.error('Error fetching page:', error);
      res.status(500).json({ error: 'Failed to fetch page' });
    }
  });

  app.post('/api/pages', async (req, res) => {
    try {
      const validatedData = insertPageSchema.parse(req.body);
      const page = await storage.createPage(validatedData);
      res.status(201).json(page);
    } catch (error) {
      console.error('Error creating page:', error);
      res.status(400).json({ error: 'Invalid page data' });
    }
  });

  app.put('/api/pages/:id', async (req, res) => {
    try {
      const validatedData = insertPageSchema.partial().parse(req.body);
      const page = await storage.updatePage(req.params.id, validatedData);
      if (!page) {
        return res.status(404).json({ error: 'Page not found' });
      }
      res.json(page);
    } catch (error) {
      console.error('Error updating page:', error);
      res.status(400).json({ error: 'Invalid page data' });
    }
  });

  // Page state management
  app.patch('/api/pages/:id/state', async (req, res) => {
    try {
      const { state } = req.body;
      if (!['Draft', 'Live', 'Expired'].includes(state)) {
        return res.status(400).json({ error: 'Invalid state. Must be Draft, Live, or Expired' });
      }

      const currentPage = await storage.getPage(req.params.id);
      if (!currentPage) {
        return res.status(404).json({ error: 'Page not found' });
      }

      const updateData: Partial<InsertPage> = { state };
      
      // Set publishAt when moving to Live state
      if (state === 'Live' && currentPage.state !== 'Live') {
        updateData.publishAt = new Date();
      }
      
      // Set expireAt when moving to Expired state
      if (state === 'Expired' && currentPage.state !== 'Expired') {
        updateData.expireAt = new Date();
      }

      const page = await storage.updatePage(req.params.id, updateData);
      res.json(page);
    } catch (error) {
      console.error('Error updating page state:', error);
      res.status(500).json({ error: 'Failed to update page state' });
    }
  });

  app.delete('/api/pages/:id', async (req, res) => {
    try {
      const success = await storage.deletePage(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Page not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting page:', error);
      res.status(500).json({ error: 'Failed to delete page' });
    }
  });

  // Links routes
  app.get('/api/links', async (req, res) => {
    try {
      const links = await storage.getLinks();
      res.json(links);
    } catch (error) {
      console.error('Error fetching links:', error);
      res.status(500).json({ error: 'Failed to fetch links' });
    }
  });

  app.post('/api/links', async (req, res) => {
    try {
      const validatedData = insertLinkSchema.parse(req.body);
      const link = await storage.createLink(validatedData);
      res.status(201).json(link);
    } catch (error) {
      console.error('Error creating link:', error);
      res.status(400).json({ error: 'Invalid link data' });
    }
  });

  app.delete('/api/links/:id', async (req, res) => {
    try {
      const success = await storage.deleteLink(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Link not found' });
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting link:', error);
      res.status(500).json({ error: 'Failed to delete link' });
    }
  });

  // Media routes
  app.get('/api/media', async (req, res) => {
    try {
      const { search } = req.query;
      const media = search && typeof search === 'string' 
        ? await storage.searchMedia(search)
        : await storage.getMedia();
      res.json(media);
    } catch (error) {
      console.error('Error fetching media:', error);
      res.status(500).json({ error: 'Failed to fetch media' });
    }
  });

  app.post('/api/media/upload', upload.array('files', 10), async (req, res) => {
    try {
      if (!req.files || !Array.isArray(req.files)) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const uploadedMedia = [];
      for (const file of req.files) {
        const mediaData = {
          filename: file.filename,
          originalName: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          path: file.path,
          tags: [],
        };
        const media = await storage.createMedia(mediaData);
        uploadedMedia.push(media);
      }

      res.status(201).json(uploadedMedia);
    } catch (error) {
      console.error('Error uploading media:', error);
      res.status(500).json({ error: 'Failed to upload media' });
    }
  });

  app.delete('/api/media/:id', async (req, res) => {
    try {
      const media = await storage.getMediaItem(req.params.id);
      if (!media) {
        return res.status(404).json({ error: 'Media not found' });
      }

      // Delete file from filesystem
      try {
        fs.unlinkSync(media.path);
      } catch (error) {
        console.warn('Failed to delete file from filesystem:', error);
      }

      const success = await storage.deleteMedia(req.params.id);
      res.json({ success });
    } catch (error) {
      console.error('Error deleting media:', error);
      res.status(500).json({ error: 'Failed to delete media' });
    }
  });

  // Serve uploaded media files
  app.get('/api/media/file/:filename', (req, res) => {
    const filePath = path.join(uploadDir, req.params.filename);
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  });

  // AI generation routes
  app.post('/api/generate', async (req, res) => {
    try {
      const { prompt, pageType, pageName, options } = req.body;
      
      if (!prompt || !pageType || !pageName) {
        return res.status(400).json({ error: 'Missing required fields: prompt, pageType, pageName' });
      }

      // Create generation record
      const generationData = {
        prompt,
        pageType,
        status: 'processing' as const,
      };
      
      const generation = await storage.createGeneration(generationData);
      
      // Start AI generation (this would be better as a background job in production)
      const startTime = Date.now();
      
      try {
        const generatedContent = await generatePageWithAI(prompt, pageType, options);
        const thumbnail = await generatePageThumbnail(generatedContent.html, generatedContent.css);
        
        // Create the page
        const pageData = {
          name: pageName,
          state: 'Draft' as const,
          html: generatedContent.html,
          css: generatedContent.css,
          js: generatedContent.js,
          thumbnail,
          pageType,
        };
        
        const page = await storage.createPage(pageData);
        
        // Update generation record
        const duration = Date.now() - startTime;
        await storage.updateGeneration(generation.id, {
          pageId: page.id,
          status: 'completed',
          duration,
        });
        
        res.status(201).json({ page, generation: { ...generation, status: 'completed', duration, pageId: page.id } });
      } catch (error) {
        // Update generation record with failure
        await storage.updateGeneration(generation.id, {
          status: 'failed',
          duration: Date.now() - startTime,
        });
        throw error;
      }
    } catch (error) {
      console.error('Error generating page:', error);
      res.status(500).json({ 
        error: 'Failed to generate page', 
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.get('/api/generations', async (req, res) => {
    try {
      const generations = await storage.getGenerations();
      res.json(generations);
    } catch (error) {
      console.error('Error fetching generations:', error);
      res.status(500).json({ error: 'Failed to fetch generations' });
    }
  });

  // Export routes
  app.post('/api/export', async (req, res) => {
    try {
      const options = req.body;
      const result = await exportSite(options);
      res.json(result);
    } catch (error) {
      console.error('Error exporting site:', error);
      res.status(500).json({ error: 'Failed to export site' });
    }
  });

  // Stats endpoint for dashboard
  app.get('/api/stats', async (req, res) => {
    try {
      const allPages = await storage.getPages();
      const media = await storage.getMedia();
      
      const stats = {
        totalPages: allPages.length,
        livePages: allPages.filter(p => p.state === 'Live').length,
        draftPages: allPages.filter(p => p.state === 'Draft').length,
        expiredPages: allPages.filter(p => p.state === 'Expired').length,
        mediaFiles: media.length,
      };
      
      res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
