import type { ComponentType } from 'react';
import {
  ZapIcon,
  InboxIcon,
  SparklesIcon,
  BotIcon,
  FileTextIcon,
  GoogleGIcon,
  GmailIcon,
  DiscordIcon,
  GDocsIcon,
  MeetIcon,
  NotionIcon,
  AirtableIcon,
  GSheetsIcon,
  GFormsIcon,
  ApiCloudIcon,
  SlackIcon,
  AwsIcon,
  DriveIcon,
  EditIcon
} from '../Icons';

export type IconComponent = ComponentType<{ className?: string }>;

/**
 * Controlled registry mapping stable icon identifiers (and legacy emoji fallbacks)
 * to approved SVG icon components.
 */
export const ICON_REGISTRY: Record<string, IconComponent> = {
  // Stable catalog icon identifiers
  'trigger-manual': ZapIcon,
  'ai-gemini': GoogleGIcon,
  'ai-chatgpt': BotIcon,
  'ai-claude': SparklesIcon,
  'agent-ai': BotIcon,
  'logic-if': SparklesIcon,
  'integration-gmail': GmailIcon,
  'integration-slack': SlackIcon,
  'integration-discord': DiscordIcon,
  'integration-gdocs': GDocsIcon,
  'integration-google-meet': MeetIcon,
  'integration-notion': NotionIcon,
  'integration-airtable': AirtableIcon,
  'integration-gsheets': GSheetsIcon,
  'integration-gforms': GFormsIcon,
  'integration-api': ApiCloudIcon,
  'integration-aws': AwsIcon,
  'integration-drive': DriveIcon,
  'data-input': InboxIcon,
  'data-text': FileTextIcon,
  'data-edit-fields': EditIcon,


  // Node type aliases
  'manual-trigger': ZapIcon,
  gemini: GoogleGIcon,
  chatgpt: BotIcon,
  claude: SparklesIcon,
  'ai-agent': BotIcon,
  'if-condition': SparklesIcon,
  gmail: GmailIcon,
  slack: SlackIcon,
  'edit-fields': EditIcon,
  discord: DiscordIcon,
  input: InboxIcon,
  text: FileTextIcon,

  // Legacy emoji fallbacks (safe transition before DB re-seed)
  '⚡': ZapIcon,
  '✨': GoogleGIcon,
  '🤖': BotIcon,
  '🧠': SparklesIcon,
  '🔮': BotIcon,
  '🔀': SparklesIcon,
  '📧': GmailIcon,
  '💬': SlackIcon,
  '👾': DiscordIcon,
  '📥': InboxIcon,
  '📝': FileTextIcon,
};

export const FALLBACK_ICON: IconComponent = SparklesIcon;
