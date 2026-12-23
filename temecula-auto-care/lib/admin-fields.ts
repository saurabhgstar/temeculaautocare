import type { Field } from '@/components/admin/FieldsForm';
import { HOME_SECTIONS } from './seed';

export const statusField: Field = { key: 'status', label: 'Visibility', type: 'select', options: [{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft, hidden from visitors' }] };

export const tagsField: Field = { key: 'tags', label: 'Tags', help: 'Separate with commas, for example: brakes, brake pads, Temecula. On blog posts they also appear as links to related posts.' };

export const seoFields = (path: string): Field[] => [
  { key: 'searchPreview', label: 'Search preview', type: 'searchPreview', path },
  { key: 'seoTitle', label: 'Page title for search', goal: 60, help: 'Leave empty to use the page title.' },
  { key: 'seoDescription', label: 'Search description', type: 'textarea', goal: 155 },
  tagsField,
  { key: 'ogImage', label: 'Image for social sharing', type: 'image', help: 'Best at 1200 by 630 pixels.' },
  { key: 'noindex', label: 'Hide this page from search engines', type: 'toggle' },
];

const titleText: Field[] = [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', type: 'textarea' }];
const photoFields: Field[] = [{ key: 'image', label: 'Photo', type: 'image' }, { key: 'alt', label: 'What the photo shows' }];

/** Sections that can be added to any page. */
export const blocksField: Field = {
  key: 'blocks', label: 'Extra sections', type: 'list', itemName: 'section', help: 'Add as many as you like and move them into order.', fields: [
    { key: 'type', label: 'Kind of section', type: 'select', options: [{ value: '', label: 'Text' }, { value: 'photo', label: 'Photo with text' }, { value: 'photos', label: 'Photo gallery' }, { value: 'faq', label: 'Questions and answers' }, { value: 'cta', label: 'Red band with a button' }] },
    { key: 'heading', label: 'Heading' },
    { key: 'html', label: 'Text', type: 'html' },
    { key: 'image', label: 'Photo', type: 'image', when: ['type', ['photo']] },
    { key: 'alt', label: 'What the photo shows', when: ['type', ['photo']] },
    { key: 'photos', label: 'Photos', type: 'list', itemName: 'photo', when: ['type', ['photos']], fields: photoFields },
    { key: 'questions', label: 'Questions', type: 'list', itemName: 'question', when: ['type', ['faq']], fields: [{ key: 'q', label: 'Question' }, { key: 'a', label: 'Answer', type: 'textarea' }] },
    { key: 'button', label: 'Button text', when: ['type', ['', 'photo', 'cta']] },
    { key: 'href', label: 'Button link', when: ['type', ['', 'photo', 'cta']] },
  ],
};
export const pageData: Field = { key: 'data', label: 'Sections', type: 'group', fields: [blocksField] };

export const homeFields: Field = {
  key: 'data', label: 'Home page sections', type: 'group', fields: [
    { key: 'order', label: 'Order of sections', type: 'list', itemName: 'section', fixed: HOME_SECTIONS, fields: [], help: 'Move sections up or down, or untick one to hide it. The opening and the contact form always stay in place.' },
    { key: 'heroHeading', label: 'Main heading' },
    { key: 'heroText', label: 'Text under the heading', type: 'textarea' },
    { key: 'heroButton', label: 'Form button text' },
    { key: 'heroImage', label: 'Opening photo', type: 'image', help: 'Best at 1700 by 1400 pixels, with the subject on the left or in the middle.' },
    { key: 'heroAlt', label: 'What the opening photo shows' },
    { key: 'spots', label: 'Points the sight locks on to', type: 'list', itemName: 'point', help: 'Across and Down are percentages of the photo: 0 is the left or top edge, 100 is the right or bottom edge.', fields: [{ key: 'name', label: 'Name' }, { key: 'price', label: 'Price' }, { key: 'href', label: 'Link' }, { key: 'x', label: 'Across, 0 to 100' }, { key: 'y', label: 'Down, 0 to 100' }] },
    { key: 'servicesHeading', label: 'Services heading' },
    { key: 'servicesText', label: 'Services text', type: 'textarea' },
    { key: 'stepsHeading', label: 'How we work heading' },
    { key: 'steps', label: 'How we work steps', type: 'list', itemName: 'step', help: 'These appear one by one as the 3D wheel comes apart. Four steps fit the animation best.', fields: titleText },
    { key: 'warrantyMiles', label: 'Warranty number', help: 'Rolls into place like an odometer.' },
    { key: 'warrantyUnit', label: 'Warranty unit' },
    { key: 'warrantyHeading', label: 'Warranty text', type: 'textarea' },
    { key: 'promiseHeading', label: 'Reasons heading' },
    { key: 'promises', label: 'Reasons to choose the shop', type: 'list', itemName: 'reason', fields: titleText },
    { key: 'photosHeading', label: 'Shop photos heading' },
    { key: 'photos', label: 'Shop photos', type: 'list', itemName: 'photo', help: 'This section stays hidden until you add a photo.', fields: photoFields },
    blocksField,
  ],
};
