import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  {
    slug: 'triggers',
    name: 'Triggers',
    description: 'Events that initiate workflow execution',
    displayOrder: 1,
  },
  {
    slug: 'ai-models',
    name: 'AI Models',
    description: 'Foundation language and reasoning models',
    displayOrder: 2,
  },
  {
    slug: 'ai-agents',
    name: 'AI Agents',
    description: 'Autonomous agents with tool usage and memory',
    displayOrder: 3,
  },
  {
    slug: 'logic',
    name: 'Logic',
    description: 'Control flow, conditions, and data routing',
    displayOrder: 4,
  },
  {
    slug: 'integrations',
    name: 'Integrations',
    description: 'External third-party applications and services',
    displayOrder: 5,
  },
  {
    slug: 'data',
    name: 'Data',
    description: 'Data inputs, transformations, and storage',
    displayOrder: 6,
  },
];

const nodes = [
  // 1. Triggers
  {
    type: 'manual-trigger',
    name: 'Manual Trigger',
    description: 'Start workflow execution manually on demand',
    icon: '⚡',
    categorySlug: 'triggers',
    isTrigger: true,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },

  // 2. AI Models
  {
    type: 'gemini',
    name: 'Gemini',
    description: 'Google Gemini large language model for content generation',
    icon: '✨',
    categorySlug: 'ai-models',
    isTrigger: false,
    availability: 'active', // <--- Active: Tested GeminiExecutor exists
    defaultParams: {
      model: 'gemini-2.5-flash',
      userPrompt: '',
    },
    fields: [
      {
        key: 'userPrompt',
        label: 'Prompt',
        type: 'textarea',
        placeholder: 'Enter prompt or instructions...',
      },
    ],
  },
  {
    type: 'chatgpt',
    name: 'ChatGPT',
    description: 'OpenAI GPT models for text generation',
    icon: '🤖',
    categorySlug: 'ai-models',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },
  {
    type: 'claude',
    name: 'Claude',
    description: 'Anthropic Claude model for reasoning and analysis',
    icon: '🧠',
    categorySlug: 'ai-models',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },

  // 3. AI Agents
  {
    type: 'ai-agent',
    name: 'AI Agent',
    description: 'Autonomous reasoning agent with tool execution',
    icon: '🔮',
    categorySlug: 'ai-agents',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },

  // 4. Logic
  {
    type: 'if-condition',
    name: 'IF Condition',
    description: 'Branch execution based on true/false conditions',
    icon: '🔀',
    categorySlug: 'logic',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },

  // 5. Integrations
  {
    type: 'gmail',
    name: 'Gmail',
    description: 'Send and receive emails via Google Gmail',
    icon: '📧',
    categorySlug: 'integrations',
    isTrigger: false,
    availability: 'coming_soon', // <--- Coming soon: executor not yet built
    defaultParams: {
      recipient: '',
      subject: '',
    },
    fields: [
      { key: 'recipient', label: 'To', type: 'text', placeholder: 'user@example.com' },
      { key: 'subject', label: 'Subject', type: 'text', placeholder: 'Subject line' },
    ],
  },
  {
    type: 'slack',
    name: 'Slack',
    description: 'Post notifications to Slack channels',
    icon: '💬',
    categorySlug: 'integrations',
    isTrigger: false,
    availability: 'coming_soon',
    badge: 'coming soon',
    defaultParams: {},
    fields: [],
  },
  {
    type: 'discord',
    name: 'Discord',
    description: 'Send alerts to Discord channels via webhooks',
    icon: '👾',
    categorySlug: 'integrations',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },

  // 6. Data
  {
    type: 'input',
    name: 'Nodq Input',
    description: 'Initial data input holding text or query parameters',
    icon: '📥',
    categorySlug: 'data',
    isTrigger: false,
    availability: 'active', // <--- Active: Tested InputExecutor exists
    defaultParams: {
      fieldName: '',
    },
    fields: [
      {
        key: 'fieldName',
        label: 'Field Value',
        type: 'text',
        placeholder: 'Enter input data...',
      },
    ],
  },
  {
    type: 'text',
    name: 'Text',
    description: 'Static text template or prompt block',
    icon: '📝',
    categorySlug: 'data',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },
];

async function main() {
  console.log('Seeding categories...');
  for (const category of categories) {
    await prisma.nodeCategory.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
  }

  console.log('Seeding node definitions...');
  for (const node of nodes) {
    await prisma.nodeDefinition.upsert({
      where: { type: node.type },
      update: node,
      create: node,
    });
  }

  console.log('Seeding completed successfully! 🌱');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });