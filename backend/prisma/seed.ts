import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  {
    slug: 'triggers',
    name: 'Triggers',
    description: 'Events that initiate workflow execution',
    displayOrder: 0,
  },
  {
    slug: 'advanced-ai',
    name: 'Advanced AI',
    description: 'Language models, reasoning, and autonomous AI agents',
    displayOrder: 1,
  },
  {
    slug: 'app-actions',
    name: 'Actions in an App',
    description: 'Perform operations in external apps and services',
    displayOrder: 2,
  },
  {
    slug: 'data-transformation',
    name: 'Data Transformation',
    description: 'Provide, format, and transform workflow data',
    displayOrder: 3,
  },
  {
    slug: 'flow',
    name: 'Flow',
    description: 'Branch, route, and control workflow execution',
    displayOrder: 4,
  },
  {
    slug: 'core',
    name: 'Core',
    description: 'Essential built-in utilities and helpers',
    displayOrder: 5,
  },
  {
    slug: 'human-in-the-loop',
    name: 'Human in the Loop',
    description: 'Pause for human review, input, or approval',
    displayOrder: 6,
  },
];

const triggerMechanisms = [
  {
    slug: 'manual',
    name: 'Trigger manually',
    description: 'Start the workflow when you click Run.',
    icon: 'trigger-manual',
    displayOrder: 1,
    isAvailable: true,
  },
  {
    slug: 'app_event',
    name: 'On app event',
    description: 'Start when something happens in an external app.',
    icon: 'integration-gmail',
    displayOrder: 2,
    isAvailable: true,
  },
  {
    slug: 'schedule',
    name: 'On a schedule',
    description: 'Start the workflow at a configured time or interval.',
    icon: 'trigger-schedule',
    displayOrder: 3,
    isAvailable: false,
  },
  {
    slug: 'webhook',
    name: 'On webhook call',
    description: 'Start the workflow when an HTTP request arrives.',
    icon: 'trigger-webhook',
    displayOrder: 4,
    isAvailable: false,
  },
];

const nodes = [
  // 1. Triggers
  // 1. Triggers — add Gmail Trigger
  {
    type: 'gmail-new-email',
    name: 'Gmail: New Email',
    description: 'Trigger workflow when a new email arrives in Gmail',
    icon: 'integration-gmail',
    appSlug: 'gmail',
    operation: 'new_email',
    categorySlug: 'triggers',
    isTrigger: true,
    triggerType: 'app_event',
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },

  {
    type: 'manual-trigger',
    name: 'Manual Trigger',
    description: 'Start workflow execution manually on demand',
    icon: 'trigger-manual',
    categorySlug: 'triggers',
    isTrigger: true,
    triggerType: 'manual',
    availability: 'active',
    defaultParams: {},
    fields: [],
  },

  // 2. AI Models
  {
    type: 'gemini',
    name: 'Gemini',
    description: 'Google Gemini large language model for content generation',
    icon: 'ai-gemini',
    categorySlug: 'advanced-ai',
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
    icon: 'ai-chatgpt',
    categorySlug: 'advanced-ai',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },
  {
    type: 'claude',
    name: 'Claude',
    description: 'Anthropic Claude model for reasoning and analysis',
    icon: 'ai-claude',
    categorySlug: 'advanced-ai',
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
    icon: 'agent-ai',
    categorySlug: 'advanced-ai',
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
    icon: 'logic-if',
    categorySlug: 'flow',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },

  // 5. Integrations
  // 5. Integrations
  {
    type: 'gmail',
    name: 'Gmail: Send Email',
    description: 'Send emails via Google Gmail',
    icon: 'integration-gmail',
    appSlug: 'gmail',
    operation: 'send_email',
    categorySlug: 'app-actions',
    isTrigger: false,
    availability: 'coming_soon',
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
    name: 'Slack: Send Message',
    description: 'Post notifications to Slack channels',
    icon: 'integration-slack',
    appSlug: 'slack',
    operation: 'send_message',
    categorySlug: 'app-actions',
    isTrigger: false,
    availability: 'coming_soon',
    badge: 'coming soon',
    defaultParams: {},
    fields: [],
  },
  {
    type: 'discord',
    name: 'Discord: Send Message',
    description: 'Send alerts to Discord channels via webhooks',
    icon: 'integration-discord',
    appSlug: 'discord',
    operation: 'send_message',
    categorySlug: 'app-actions',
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
    icon: 'data-input',
    categorySlug: 'data-transformation',
    isTrigger: false,
    availability: 'active',
    defaultParams: { fields: [] },
    fields: [],
  },
  {
    type: 'text',
    name: 'Text',
    description: 'Static text template or prompt block',
    icon: 'data-text',
    categorySlug: 'data-transformation',
    isTrigger: false,
    availability: 'coming_soon',
    defaultParams: {},
    fields: [],
  },
  {
    type: 'edit-fields',
    name: 'Edit Fields',
    description: 'Set, rename, or transform fields in your data',
    icon: 'data-edit-fields',  // new icon identifier
    categorySlug: 'data-transformation',
    isTrigger: false,
    availability: 'active',
    defaultParams: { fields: [] },
    fields: [
      { key: 'fields', label: 'Fields', type: 'json', placeholder: 'Define output fields...' }
    ],
  }

];

async function main() {
  await prisma.$transaction(async (tx) => {
    console.log('Seeding trigger mechanisms...');
    for (const mech of triggerMechanisms) {
      await tx.triggerMechanism.upsert({
        where: { slug: mech.slug },
        update: mech,
        create: mech,
      });
    }

    console.log('Seeding categories...');
    for (const category of categories) {
      await tx.nodeCategory.upsert({
        where: { slug: category.slug },
        update: category,
        create: category,
      });
    }

    console.log('Seeding node definitions...');
    for (const node of nodes) {
      await tx.nodeDefinition.upsert({
        where: { type: node.type },
        update: node,
        create: node,
      });
    }

    console.log('Removing obsolete categories...');
    await tx.nodeCategory.deleteMany({
      where: {
        slug: { in: ['ai-models', 'ai-agents', 'logic', 'integrations', 'data'] },
      },
    });
  });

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