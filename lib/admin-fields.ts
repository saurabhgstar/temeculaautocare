import type { Field } from '@/components/admin/FieldsForm';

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
export const homeFields: Field = {
  key: 'data', label: 'Home page sections', type: 'group', fields: [
    { key: 'heroHeading', label: 'Main heading' },
    { key: 'heroText', label: 'Text under the heading', type: 'textarea' },
    { key: 'heroButton', label: 'Form button text' },
    { key: 'steps', label: 'How we work', type: 'list', itemName: 'step', help: 'These appear one by one as the 3D wheel comes apart. Four steps fit the animation best.', fields: titleText },
    { key: 'photosHeading', label: 'Shop photos heading' },
    { key: 'photos', label: 'Shop photos', type: 'list', itemName: 'photo', help: 'This section stays hidden until you add a photo.', fields: [{ key: 'image', label: 'Photo', type: 'image' }, { key: 'alt', label: 'What the photo shows' }] },
    { key: 'servicesHeading', label: 'Services heading' },
    { key: 'servicesText', label: 'Services text', type: 'textarea' },
    { key: 'promiseHeading', label: 'Reasons heading' },
    { key: 'promises', label: 'Reasons to choose the shop', type: 'list', itemName: 'reason', fields: titleText },
  ],
};
