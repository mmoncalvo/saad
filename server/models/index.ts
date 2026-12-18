import 'reflect-metadata';
import { Authority, Event, HistoryEntry, Link, Period, Project, SocialLink } from './content.js';
import { SiteSettings } from './SiteSettings.js';
import { User } from './User.js';

export { Authority, Event, HistoryEntry, Link, Period, Project, SiteSettings, SocialLink, User };
export const models = [User, SiteSettings, Event, Period, HistoryEntry, Authority, Project, Link, SocialLink];
