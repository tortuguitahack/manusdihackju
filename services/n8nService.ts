import { Workflow, WorkflowStatus, DashboardMetrics, ExecutionStat, MarketplaceItem, N8NConfig, N8NWorkflowResponse, N8NExecutionResponse, Review } from '../types';

// --- MOCK DATA GENERATORS (Fallback) ---
const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
};

const MOCK_WORKFLOWS: Workflow[] = [
  { id: '1', name: 'Lead Enrichment Pipeline', status: WorkflowStatus.ACTIVE, lastExecution: new Date().toISOString(), successRate: 98.5, totalExecutions: 1450, tags: ['CRM', 'Sales'] },
  { id: '2', name: 'Daily Slack Digest', status: WorkflowStatus.ACTIVE, lastExecution: daysAgo(0), successRate: 100, totalExecutions: 365, tags: ['Internal', 'Slack'] },
  { id: '3', name: 'Invoice Processing OCR', status: WorkflowStatus.INACTIVE, lastExecution: daysAgo(5), successRate: 75.2, totalExecutions: 42, tags: ['Finance'] },
  { id: '4', name: 'Customer Onboarding Sequence', status: WorkflowStatus.ACTIVE, lastExecution: daysAgo(1), successRate: 92.0, totalExecutions: 890, tags: ['Marketing'] },
  { id: '5', name: 'Server Health Monitor', status: WorkflowStatus.ACTIVE, lastExecution: new Date().toISOString(), successRate: 99.9, totalExecutions: 5600, tags: ['DevOps'] },
  { id: '6', name: 'Legacy Data Sync', status: WorkflowStatus.INACTIVE, lastExecution: daysAgo(20), successRate: 45.0, totalExecutions: 12, tags: ['Legacy'] },
  { id: '7', name: 'Weekly Report Generator', status: WorkflowStatus.ACTIVE, lastExecution: daysAgo(2), successRate: 88.5, totalExecutions: 52, tags: ['Reporting'] },
];

const MOCK_STATS: ExecutionStat[] = Array.from({ length: 14 }).map((_, i) => {
  const day = 13 - i;
  return {
    date: daysAgo(day),
    success: Math.floor(Math.random() * 50) + 100,
    error: Math.floor(Math.random() * 10),
  };
});

// Marketplace Mock Data
const CATEGORIES = ['Marketing', 'Finance', 'DevOps', 'Social Media', 'E-commerce', 'Productivity'];
const COLORS = ['bg-orange-500', 'bg-indigo-500', 'bg-emerald-500', 'bg-rose-500', 'bg-sky-500', 'bg-violet-500'];

const REVIEW_COMMENTS = [
  "Excellent workflow, saved me hours of setup!",
  "Works well but needed some tweaks for my specific use case.",
  "Great documentation and clean node structure.",
  "A bit expensive for what it does, but reliable.",
  "Best automation template I've purchased so far.",
  "Seamless integration with my existing stack.",
  "Had some issues with the HTTP node configuration, but got it working.",
  "Highly recommended for anyone needing quick CRM syncs."
];

const generateReviews = (count: number): Review[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `rev-${Math.random().toString(36).substr(2, 9)}`,
    user: `User${Math.floor(Math.random() * 1000)}`,
    rating: Math.floor(Math.random() * 2) + 4, // Mostly 4 or 5 stars
    comment: REVIEW_COMMENTS[Math.floor(Math.random() * REVIEW_COMMENTS.length)],
    date: daysAgo(Math.floor(Math.random() * 60)),
  }));
};

const generateMarketplaceItems = (): MarketplaceItem[] => {
  return Array.from({ length: 1000 }).map((_, i) => {
    const reviews = generateReviews(Math.floor(Math.random() * 8));
    const avgRating = reviews.length > 0 
      ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length 
      : 0;

    return {
      id: `mp-${i + 1}`,
      title: `Automation Workflow Protocol ${i + 1}`,
      description: i % 2 === 0 
        ? 'Advanced scraping and data enrichment pipeline with automatic error handling.' 
        : 'Full-stack integration for syncing CRM data with marketing tools in real-time.',
      price: Math.floor(Math.random() * 200) + 10,
      category: CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)],
      reviews: reviews,
      rating: avgRating > 0 ? Number(avgRating.toFixed(1)) : 0, 
      sales: Math.floor(Math.random() * 5000),
      imageColor: COLORS[Math.floor(Math.random() * COLORS.length)],
      createdAt: daysAgo(Math.floor(Math.random() * 90)), // Random date within last 90 days
    };
  });
};

const MOCK_MARKETPLACE_ITEMS = generateMarketplaceItems();

// --- API HELPERS ---

const getConfig = (): N8NConfig | null => {
  const stored = localStorage.getItem('n8n_config');
  return stored ? JSON.parse(stored) : null;
};

const getHeaders = (apiKey: string) => ({
  'X-N8N-API-KEY': apiKey,
  'Content-Type': 'application/json',
});

// Helper to normalize base URL
const getBaseUrl = (url: string) => {
  let cleanUrl = url.trim();
  if (cleanUrl.endsWith('/')) cleanUrl = cleanUrl.slice(0, -1);
  return cleanUrl;
};

// --- CORE SERVICES ---

export const testConnection = async (config: N8NConfig): Promise<boolean> => {
  try {
    const response = await fetch(`${getBaseUrl(config.baseUrl)}/api/v1/workflows?limit=1`, {
      headers: getHeaders(config.apiKey),
    });
    return response.ok;
  } catch (error) {
    console.error("N8N Connection Test Failed:", error);
    return false;
  }
};

export const getWorkflows = async (): Promise<Workflow[]> => {
  const config = getConfig();

  // Mode: LIVE API
  if (config) {
    try {
      // 1. Fetch Workflows
      const wResponse = await fetch(`${getBaseUrl(config.baseUrl)}/api/v1/workflows`, {
        headers: getHeaders(config.apiKey),
      });
      if (!wResponse.ok) throw new Error('Failed to fetch workflows');
      const wData: { data: N8NWorkflowResponse[] } = await wResponse.json();

      // 2. Fetch recent executions for calculating basic stats (This is heavy, so we limit it in a real app or use a summary endpoint if available)
      // Note: N8N Public API doesn't provide aggregated stats per workflow easily. 
      // We will fetch the last 100 executions to approximate "recent status".
      const eResponse = await fetch(`${getBaseUrl(config.baseUrl)}/api/v1/executions?limit=100`, {
        headers: getHeaders(config.apiKey),
      });
      
      const executions: N8NExecutionResponse[] = eResponse.ok ? (await eResponse.json()).data : [];

      // Map API data to App Types
      return wData.data.map(n8nW => {
        const wfExecutions = executions.filter(e => e.workflowId === n8nW.id);
        const total = wfExecutions.length;
        const success = wfExecutions.filter(e => e.status === 'success').length;
        const successRate = total > 0 ? (success / total) * 100 : 100; // Default to 100 if no recent runs
        
        const lastRun = wfExecutions.length > 0 ? wfExecutions[0].startedAt : new Date().toISOString();

        return {
          id: n8nW.id,
          name: n8nW.name,
          status: n8nW.active ? WorkflowStatus.ACTIVE : WorkflowStatus.INACTIVE,
          lastExecution: lastRun,
          successRate: Math.round(successRate * 10) / 10,
          totalExecutions: total, // Only recent ones known via API in this simple implementation
          tags: n8nW.tags ? n8nW.tags.map(t => t.name) : [],
        };
      });

    } catch (error) {
      console.error("API Error, falling back to mock:", error);
      // Fallback to mock is handled below naturally if we return nothing or throw? 
      // For UX, if configured but fails, we might want to return empty or alert.
      // But for robustness in this demo, let's revert to mock only if explicitly disconnected?
      // No, let's return MOCK if API fails to ensure the UI doesn't break.
    }
  }

  // Mode: MOCK DATA
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCK_WORKFLOWS), 600);
  });
};

export const getDashboardMetrics = async (): Promise<DashboardMetrics> => {
  const config = getConfig();

  if (config) {
    try {
      // Fetch Workflows & Executions
      const [workflows, wResponse] = await Promise.all([
        getWorkflows(),
        fetch(`${getBaseUrl(config.baseUrl)}/api/v1/executions?limit=200`, { headers: getHeaders(config.apiKey) })
      ]);

      const executions: N8NExecutionResponse[] = wResponse.ok ? (await wResponse.json()).data : [];

      const totalWorkflows = workflows.length;
      const activeWorkflows = workflows.filter(w => w.status === WorkflowStatus.ACTIVE).length;
      const totalExecutions = executions.length; // From the fetched batch
      const avgSuccessRate = workflows.length > 0 
        ? workflows.reduce((acc, curr) => acc + curr.successRate, 0) / workflows.length
        : 0;

      // Calculate Timeline Stats (Group by day)
      const statsMap = new Map<string, ExecutionStat>();
      
      // Initialize last 14 days
      for(let i=0; i<14; i++) {
        const d = daysAgo(i);
        statsMap.set(d, { date: d, success: 0, error: 0 });
      }

      executions.forEach(ex => {
        const date = ex.startedAt.split('T')[0];
        if (statsMap.has(date)) {
          const stat = statsMap.get(date)!;
          if (ex.status === 'success') stat.success++;
          else stat.error++;
        }
      });

      const recentExecutions = Array.from(statsMap.values()).reverse().sort((a, b) => a.date.localeCompare(b.date));

      return {
        totalWorkflows,
        activeWorkflows,
        totalExecutions,
        avgSuccessRate,
        recentExecutions
      };

    } catch (error) {
       console.error("API Error generating metrics", error);
    }
  }

  // Mock Fallback
  return new Promise((resolve) => {
    setTimeout(() => {
      const totalWorkflows = MOCK_WORKFLOWS.length;
      const activeWorkflows = MOCK_WORKFLOWS.filter(w => w.status === WorkflowStatus.ACTIVE).length;
      const totalExecutions = MOCK_WORKFLOWS.reduce((acc, curr) => acc + curr.totalExecutions, 0);
      const avgSuccessRate = MOCK_WORKFLOWS.reduce((acc, curr) => acc + curr.successRate, 0) / totalWorkflows;

      resolve({
        totalWorkflows,
        activeWorkflows,
        totalExecutions,
        avgSuccessRate,
        recentExecutions: MOCK_STATS
      });
    }, 800);
  });
};

export const getMarketplaceItems = async (page = 1, limit = 20): Promise<{ items: MarketplaceItem[], total: number }> => {
  // Marketplace is always "Mock" / External for this app as it's not part of the user's N8N instance
  return new Promise((resolve) => {
    setTimeout(() => {
      const start = (page - 1) * limit;
      const end = start + limit;
      resolve({
        items: MOCK_MARKETPLACE_ITEMS.slice(start, end),
        total: MOCK_MARKETPLACE_ITEMS.length
      });
    }, 400);
  });
};