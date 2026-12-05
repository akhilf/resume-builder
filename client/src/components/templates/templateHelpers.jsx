import React from 'react';
import { Mail, Phone, MapPin, Globe, Linkedin, Github } from 'lucide-react';

export function parseBullets(text) {
  if (!text) return [];
  return text
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

export function getContactItems(personal = {}) {
  const items = [];
  if (personal.email) items.push({ key: 'email', icon: Mail, text: personal.email });
  if (personal.phone) items.push({ key: 'phone', icon: Phone, text: personal.phone });
  if (personal.location) items.push({ key: 'location', icon: MapPin, text: personal.location });
  if (personal.website) items.push({ key: 'website', icon: Globe, text: personal.website });
  if (personal.linkedin) items.push({ key: 'linkedin', icon: Linkedin, text: personal.linkedin });
  if (personal.github) items.push({ key: 'github', icon: Github, text: personal.github });
  return items;
}

export function hasSectionContent(sectionKey, data) {
  switch (sectionKey) {
    case 'summary':
      return Boolean(data.summary?.trim());
    case 'experience':
      return Array.isArray(data.experience) && data.experience.length > 0;
    case 'projects':
      return Array.isArray(data.projects) && data.projects.length > 0;
    case 'education':
      return Array.isArray(data.education) && data.education.length > 0;
    case 'skills':
      return Array.isArray(data.skills) && data.skills.filter(Boolean).length > 0;
    case 'certifications':
      return Array.isArray(data.certifications) && data.certifications.length > 0;
    default:
      return false;
  }
}
