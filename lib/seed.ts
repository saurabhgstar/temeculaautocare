import type { DatabaseSync } from 'node:sqlite';
import { posts } from './seed-posts';

// Starting content, taken from temeculaautocare.com in December 2026.
// It is written to the database once. After that, the dashboard is the source of truth.

const REVIEWS = {
  google: 'https://www.google.com/search?q=Temecula+Accurate+Auto+Care#lrd=0x80db7fcbe7924dbf:0x7f0c788ffb0b7b,1,,,',
  yelp: 'https://www.yelp.com/biz/temecula-accurate-auto-care-temecula-2',
  facebook: 'https://www.facebook.com/pg/TemeculaAccurateAutoCare/reviews/',
};

export const settings = {
  site: {
    name: 'Temecula Accurate Auto Care',
    logo: '/logo-emblem.svg',
    favicon: '',
    textPhone: '(951) 414-3851',
    phone: '(951) 506-2886',
    email: 'TemeculaAccurateAutoCare@Gmail.com',
    street: '28127 Jefferson Avenue',
    city: 'Temecula',
    region: 'CA',
    zip: '92590',
    hours: [
      { days: 'Monday to Thursday', time: '8:00 am – 6:00 pm' },
      { days: 'Friday', time: '8:00 am – 5:00 pm' },
      { days: 'Saturday and Sunday', time: 'Closed' },
    ],
    googleUrl: REVIEWS.google,
    yelpUrl: REVIEWS.yelp,
    facebookUrl: REVIEWS.facebook,
    mapEmbed:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d6653.8885360918175!2d-117.15493390000002!3d33.5028271!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80db7fcbe7924dbf%3A0x7f0c788ffb0b7b!2sTemecula%20Accurate%20Auto%20Care!5e0!3m2!1sen!2sus',
    serviceArea:
      'Murrieta, Fallbrook, Wildomar, Canyon Lake, Sun City, Lake Elsinore, Hemet, Perris, East Hemet, Vista, San Jacinto, San Marcos, Oceanside, Carlsbad, Escondido',
  },
  seo: {
    titleSuffix: ' | Temecula Auto Care',
    defaultDescription:
      'Auto repair and factory-scheduled maintenance in Temecula, CA. ASE-certified master technicians and a 3-year/36,000-mile warranty. Text (951) 414-3851.',
    ogImage: '',
    hideFromSearch: false,
  },
  menus: {
    header: [
      { label: 'Auto services', href: '/auto-services/' },
      { label: 'Coupons', href: '/coupon/' },
      { label: 'Blog', href: '/blog/' },
      { label: 'Contact us', href: '/contacts/' },
    ],
    footer: [
      { label: 'Home', href: '/' },
      { label: 'Auto services', href: '/auto-services/' },
      { label: 'Coupons', href: '/coupon/' },
      { label: 'Blog', href: '/blog/' },
      { label: 'Contact us', href: '/contacts/' },
    ],
  },
  offers: {
    checks: [
      { name: 'Brake check', price: 'Free', note: '', href: '/auto-services/brakes/' },
      { name: 'Suspension check', price: 'Free', note: '', href: '/auto-services/shocks-and-struts/' },
      { name: 'Fluid check', price: 'Free', note: '', href: '/auto-services/fluid-leaks/' },
      { name: 'Overall vehicle inspection', price: '$95', note: 'With no malfunction indicator lights on', href: '/contacts/' },
      { name: 'AC inspection', price: '$175', note: '', href: '/auto-services/air-conditioning/' },
      { name: 'Check engine light diagnostics', price: '$190', note: 'Waived if repairs are performed', href: '/auto-services/check-engine-light/' },
    ],
    coupons: [
      { value: '$150 off', title: 'Complete front struts', detail: 'Applies to installation of complete front struts.' },
      { value: '$200 off', title: 'Front and rear shocks or struts', detail: 'Applies to installation of front and rear shocks or struts.' },
      { value: 'Free', title: 'Wiper blades', detail: 'When you spend over $200 on anything.' },
      { value: 'Free', title: 'Wiper blades and engine air filter', detail: 'When you spend over $300 on anything.' },
      { value: 'Free', title: 'Wiper blades for a Yelp check-in', detail: 'Check in on Yelp while you are at the shop.' },
    ],
  },
  texts: {
    textUs: 'Text us', callUs: 'Call us', emailUs: 'Email us', bookButton: 'Book an appointment',
    checksHeading: 'Start with a check', servicesButton: 'See all services', couponsHeading: 'Current coupons', couponsButton: 'See every coupon',
    blogHeading: 'From the blog', blogButton: 'Read all posts', moreHeading: 'More from the blog', otherServices: 'Other services',
    reviewsGoogle: 'Reviews on Google', reviewsYelp: 'Reviews on Yelp', reviewsFacebook: 'Reviews on Facebook',
    formHeading: 'Book an appointment', contactHeading: 'Send us a message', couponFormHeading: 'Book with a coupon', contactImage: '/photos/headlights.webp',
    formName: 'Name', formEmail: 'Email', formPhone: 'Phone (optional)', formVehicle: 'Year, make and model (optional)', formMessage: 'What does the car need?', formButton: 'Send message',
    doneHeading: 'Message sent', doneText: 'We have your message and will get back to you during opening hours. If it is urgent, call us.',
    findUs: 'Find us', hoursHeading: 'Opening hours', areaHeading: 'Service area', footerPages: 'Pages', footerReviews: 'Reviews', footerLine: 'ASE certified, licensed and insured.',
    missingHeading: 'We could not find that page', missingText: 'The address may have changed. Try one of these instead.',
  },
  reviews: { enabled: true, heading: 'What our customers say', text: 'We have a 5-star review on Yelp. Read what other drivers say, or tell us how we did.', code: '' },
  code: { head: '', body: '', footer: '' },
  email: { enabled: false, to: '', user: '', password: '', host: 'smtp.gmail.com', port: '465' },
};

/** Home page sections in their starting order. The dashboard can reorder and hide them. */
export const HOME_SECTIONS = { checks: 'Check prices', services: 'Services', steps: 'How we work, with the 3D wheel', warranty: 'Warranty', coupons: 'Coupons', reasons: 'Reasons to choose the shop', photos: 'Shop photos', extra: 'Extra sections', reviews: 'Reviews', blog: 'Latest blog posts' };

export const homeData = {
  heroImage: '/photos/hero.webp',
  heroAlt: 'Gloved hands fitting a wheel to a car on a lift',
  spots: [
    { name: 'Brake check', price: 'Free', href: '/auto-services/brakes/', x: '21', y: '39' },
    { name: 'Suspension check', price: 'Free', href: '/auto-services/shocks-and-struts/', x: '46', y: '45' },
    { name: 'Overall inspection', price: '$95', href: '/contacts/', x: '67', y: '51' },
    { name: 'Fluid check', price: 'Free', href: '/auto-services/fluid-leaks/', x: '80', y: '22' },
  ],
  order: Object.keys(HOME_SECTIONS).map((id) => ({ id, show: true })),
  blocks: [] as object[],
  stepsHeading: 'How we work',
  warrantyMiles: '36,000',
  warrantyUnit: 'miles',
  warrantyHeading: 'Or 3 years. Our repairs stay covered after you drive away.',
  heroHeading: 'Accurate auto repair, from the wheels up',
  heroText:
    'Factory-scheduled maintenance, diagnostics and repair for drivers in Temecula, Murrieta, Wildomar and Fallbrook. Family run, with ASE-certified master diagnostic technicians.',
  heroButton: 'Book an appointment',
  steps: [
    { title: 'Diagnostics', text: 'We look for the cause, not just the symptom. A part that fails usually affects the parts around it, so we check those too.' },
    { title: 'Your quote', text: 'You see the work and the price before you decide. Bring a competing repair estimate and we will beat it by 10%.' },
    { title: 'The repair', text: 'ASE-certified technicians do the work, from brakes and struts to engines and transmissions, on domestic and foreign cars.' },
    { title: 'Back on the road', text: 'You leave with a 3-year/36,000-mile warranty, and we are here for the next scheduled service.' },
  ],
  photosHeading: 'Our newly renovated shop',
  photos: [] as { image: string; alt: string }[],
  servicesHeading: 'What we fix and maintain',
  servicesText: 'We perform all factory-scheduled maintenance, usually for about half the cost.',
  promiseHeading: 'Why drivers bring their cars here',
  promises: [
    { title: '3-year/36,000-mile warranty', text: 'We stand behind our repairs after you drive away.' },
    { title: 'ASE-certified master technicians', text: 'We only employ certified master diagnostic technicians, and their training never stops.' },
    { title: 'We beat competing estimates by 10%', text: 'We also accept all competitor coupons.' },
    { title: 'AAA Approved Auto Repair', text: 'Our repairs are also reported to CARFAX, so your service history stays with the car.' },
  ],
};

const services = [
  {
    slug: 'factory-scheduled-maintenance', title: 'Factory-scheduled maintenance',
    summary: 'The service your owner’s manual calls for, usually for about half the cost.',
    seoTitle: 'Factory-Scheduled Maintenance in Temecula, CA',
    seoDescription: 'Factory-scheduled maintenance for Honda, Toyota, Ford, Chevrolet, Nissan, Chrysler and more in Temecula, usually for about half the cost. Text (951) 414-3851.',
    content: `<p>Every manufacturer sets a maintenance schedule by mileage and time. Keeping to it extends the life of your engine. We perform all factory-scheduled maintenance, usually for about half the cost.</p>
<h2>Service intervals by make</h2>
<table><thead><tr><th>Make</th><th>Common service points</th></tr></thead><tbody>
<tr><td>Honda, Acura</td><td>Services 1 to 6, Service A and Service B, as shown on your dash</td></tr>
<tr><td>Chevrolet, GMC, Buick, Cadillac</td><td>7,500, 15,000, 22,500, 30,000, 37,000 and 45,000 miles, up to 100,000 and beyond</td></tr>
<tr><td>Nissan, Infiniti</td><td>3,750, 7,500, 11,250, 15,000, 18,750, 22,500 and 26,250 miles, up to 100,000 and beyond</td></tr>
<tr><td>Chrysler, Jeep, Dodge</td><td>8,000, 16,000, 24,000, 32,000, 40,000, 48,000 and 56,000 miles, up to 100,000 and beyond</td></tr>
<tr><td>Toyota, Lexus, Scion</td><td>5,000, 15,000, 30,000, 45,000, 60,000, 75,000 and 100,000 miles, plus “maintenance required” lights</td></tr>
<tr><td>Ford, Lincoln, Mercury</td><td>5,000, 15,000, 25,000, 30,000, 45,000, 60,000, 75,000 and 100,000 miles</td></tr>
</tbody></table>
<p>Not sure what is due? Text us your make, model, year and mileage.</p>`,
  },
  {
    slug: 'check-engine-light', title: 'Check engine light diagnostics',
    summary: 'We find out why the light is on before anyone talks about replacing parts.',
    seoTitle: 'Check Engine Light Diagnosis in Temecula, CA',
    seoDescription: 'Check engine light on? ASE-certified master diagnostic technicians in Temecula find the cause. $190 diagnostics, waived if repairs are performed.',
    content: `<p>A check engine light can mean anything from a minor sensor fault to a problem that needs attention right away. We test the system to find the cause.</p>
<h2>Signs you should book a diagnosis</h2>
<ul><li>The check engine light stays on</li><li>The engine misfires, shakes or makes unusual noises</li><li>Fuel economy drops</li><li>The car has trouble starting</li></ul>
<h2>What it costs</h2>
<p>Check engine light diagnostics are $190. The fee is waived if repairs are performed.</p>
<h2>Who does the work</h2>
<p>We only employ ASE-certified, master diagnostic technicians. In 2001, one of our technicians earned the highest score in the nation on the master diagnostic technician’s test.</p>`,
  },
  {
    slug: 'air-conditioning', title: 'Air conditioning',
    summary: 'Recharge, leak repair and replacement of failed AC parts. Inspections are $175.',
    seoTitle: 'Car AC Repair and Recharge in Temecula, CA',
    seoDescription: 'Car AC blowing warm in Temecula? $175 AC inspection, recharge with dealer-recommended refrigerant, flushing and part replacement. Text (951) 414-3851.',
    content: `<p>If your AC blows warm air, cools unevenly or takes too long to work, we inspect the system and tell you what it needs. An AC inspection is $175.</p>
<h2>What we do</h2>
<ul><li>Evacuate and recharge the system</li><li>Add the refrigerant the dealer recommends for your vehicle</li><li>Flush the refrigerant system</li><li>Replace broken parts</li></ul>`,
  },
  {
    slug: 'brakes', title: 'Brakes', scene: 'brakes',
    summary: 'Free brake checks, plus pads, rotors and hydraulic repairs.',
    seoTitle: 'Brake Repair and Free Brake Check in Temecula, CA',
    seoDescription: 'Free brake check in Temecula, CA. Squeaking, grinding or a soft pedal? ASE-certified technicians inspect pads, rotors and fluid. Text (951) 414-3851.',
    content: `<p>Brakes give you warning before they fail. If you notice any change in how the car stops, have it checked as soon as possible. Our brake check is free.</p>
<h2>Do not ignore these signs</h2>
<ul><li>Squeaking or grinding</li><li>A soft or unusual brake pedal</li><li>Vibration when you brake</li><li>Longer stopping distances</li><li>A brake warning light</li></ul>
<p>If the brakes feel unsafe, stop driving the car and call us at (951) 506-2886.</p>`,
  },
  {
    slug: 'shocks-and-struts', title: 'Shocks and struts', scene: 'suspension',
    summary: 'Free suspension checks and up to $200 off installation.',
    seoTitle: 'Shocks and Struts Replacement in Temecula, CA',
    seoDescription: 'Free suspension check in Temecula, CA. $150 off complete front struts, or $200 off front and rear shocks or struts installed. Text (951) 414-3851.',
    content: `<p>Shocks and struts keep the tires in contact with the road. When they wear, the car can bounce, lean or feel vague in corners. A suspension check is free.</p>
<h2>Current offers</h2>
<ul><li>$150 off installation of complete front struts</li><li>$200 off installation of front and rear shocks or struts</li></ul>`,
  },
  {
    slug: 'fluid-leaks', title: 'Fluid leaks',
    summary: 'Coolant, brake, oil, power steering and transmission leaks found and repaired.',
    seoTitle: 'Oil and Fluid Leak Repair in Temecula, CA',
    seoDescription: 'Spots under your car? Free fluid check in Temecula, CA. We repair coolant, oil, brake, power steering and transmission leaks. Text (951) 414-3851.',
    content: `<p>A spot under your parked car is worth checking early, because low fluid can damage major components. A fluid check is free.</p>
<h2>Leaks we repair</h2>
<ul><li>Coolant</li><li>Brake fluid</li><li>Engine oil</li><li>Power steering fluid</li><li>Transmission fluid</li></ul>`,
  },
  {
    slug: 'engine-repair', title: 'Engine repair',
    summary: 'Misfires, vibration, noises and starting trouble on any type of engine.',
    seoTitle: 'Engine Repair in Temecula, CA',
    seoDescription: 'Engine repair in Temecula, CA for domestic and foreign cars. We inspect vibration, noises, misfires and starting problems. 3-year/36,000-mile warranty.',
    content: `<p>We work on any type of engine, including foreign cars.</p>
<h2>What we inspect for</h2>
<ul><li>Vibration and unusual noises</li><li>Misfires</li><li>Low fuel economy</li><li>Starter and alternator problems</li></ul>`,
  },
  {
    slug: 'transmission', title: 'Transmission',
    summary: 'Inspection, repair and full replacement, with unlimited-mileage warranties available.',
    seoTitle: 'Transmission Repair in Temecula, CA',
    seoDescription: 'Transmission inspection, repair and replacement in Temecula, CA. Unlimited-mileage warranties available. Slipping or rough shifting? Text (951) 414-3851.',
    content: `<p>Transmission problems tend to get more expensive with time, so book an inspection when you first notice a change.</p>
<h2>What we check for</h2>
<ul><li>Slipping</li><li>Improper shifting</li><li>Leaks</li><li>Noise</li></ul>
<h2>Repair or replace</h2>
<p>We offer inspection, repair and full replacement. Unlimited-mileage warranties are available.</p>`,
  },
  {
    slug: 'batteries-and-alternators', title: 'Batteries and alternators',
    summary: 'Testing and replacement when the car is slow to start or the battery light is on.',
    seoTitle: 'Battery and Alternator Replacement in Temecula, CA',
    seoDescription: 'Car slow to start or battery light on? We test and replace batteries and alternators in Temecula, CA. Text (951) 414-3851 to book.',
    content: `<p>A weak battery and a failing alternator can look the same from the driver’s seat. We check the charging system so you replace the right part.</p>
<h2>Signs of a charging problem</h2>
<ul><li>The engine cranks slowly or will not start</li><li>The battery warning light comes on</li></ul>`,
  },
];

export function seed(d: DatabaseSync) {
  const now = new Date().toISOString();
  const set = d.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(settings)) set.run(k, JSON.stringify(v));

  const page = d.prepare(`INSERT INTO pages (path, title, template, intro, data, seoTitle, seoDescription, updatedAt) VALUES (?,?,?,?,?,?,?,?)`);
  page.run('/', 'Home', 'home', '', JSON.stringify(homeData), 'Auto Repair in Temecula, Murrieta and Wildomar, CA',
    'Family-run auto repair in Temecula, CA. Free brake, suspension and fluid checks, ASE-certified technicians and a 3-year/36,000-mile warranty. Text (951) 414-3851.', now);
  page.run('/auto-services', 'Auto services', 'services',
    'Routine maintenance, diagnostics and major repairs under one roof. We are ASE certified, licensed and insured.', '{}',
    'Auto Services in Temecula, Murrieta and Wildomar',
    'Factory-scheduled maintenance, brakes, AC, check engine diagnosis, engine and transmission repair in Temecula, CA. ASE certified, licensed and insured.', now);
  page.run('/coupon', 'Coupons', 'coupons', 'Mention the offer when you book. We also accept all competitor coupons.', '{}',
    'Auto Repair Coupons in Temecula, CA',
    'Save on auto repair in Temecula, CA: $150 off front struts, $200 off front and rear shocks or struts, plus free wiper blades. We accept competitor coupons.', now);
  page.run('/contacts', 'Contact us', 'contact', 'Tell us about the car and what it is doing. Include the year, make, model and mileage if you can.', '{}',
    'Contact Us and Book an Appointment',
    'Book auto repair at 28127 Jefferson Avenue, Temecula, CA 92590. Open Monday to Thursday 8 to 6, Friday 8 to 5. Text (951) 414-3851.', now);
  page.run('/blog', 'Car care blog', 'blog', 'Maintenance advice for local drivers, and help choosing the right repair.', '{}',
    'Car Care Tips and Advice',
    'Car care tips from Temecula Accurate Auto Care: warning signs to watch for, how to keep repair costs down and what to expect at your appointment.', now);

  const svc = d.prepare(`INSERT INTO services (slug,title,summary,content,scene,sort,seoTitle,seoDescription,updatedAt) VALUES (?,?,?,?,?,?,?,?,?)`);
  services.forEach((s, i) => svc.run(s.slug, s.title, s.summary, s.content, s.scene || '', i, s.seoTitle, s.seoDescription, now));

  const post = d.prepare(`INSERT INTO posts (slug,title,excerpt,content,category,status,publishedAt,seoDescription,updatedAt) VALUES (?,?,?,?,?,'published',?,?,?)`);
  for (const p of posts) post.run(p.slug, p.title, p.excerpt, p.content, p.category, p.date, p.excerpt, now);
}
