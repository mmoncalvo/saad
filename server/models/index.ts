import 'reflect-metadata';
import { Authority, Event, HistoryEntry, Project, SocialLink } from './content.js';
import { SiteSettings } from './SiteSettings.js';
import { User } from './User.js';

export { Authority, Event, HistoryEntry, Project, SiteSettings, SocialLink, User };
export const models = [User, SiteSettings, Event, HistoryEntry, Project, Authority, SocialLink];
