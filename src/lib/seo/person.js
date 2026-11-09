export const person = {
	'@context': 'https://schema.org',
	'@type': 'Person',
	'@id': 'https://www.alexsheppert.com/#person',
	name: 'Alexander Sheppert',
	alternateName: 'Alex Sheppert',
	givenName: 'Alexander',
	familyName: 'Sheppert',
	honorificSuffix: 'D.O., Ph.D., M.B.A.',
	url: 'https://www.alexsheppert.com/',
	image: 'https://www.alexsheppert.com/assets/img/headshot.jpg',
	description:
		'Physician-engineer building AI systems that solve real clinical problems. Internal medicine resident physician and founder and CTO of Matic Inside, a clinical AI company.',
	jobTitle: ['Internal Medicine Resident Physician', 'Founder & CTO, Matic Inside'],
	worksFor: [
		{ '@type': 'Organization', name: 'Matic Inside', url: 'https://maticinside.ai/' },
		{ '@type': 'Hospital', name: 'Legacy Salmon Creek', url: 'https://www.legacyhealth.org/' }
	],
	alumniOf: [
		{ '@type': 'CollegeOrUniversity', name: 'Noorda College of Osteopathic Medicine' },
		{ '@type': 'CollegeOrUniversity', name: 'Capitol Technology University' },
		{ '@type': 'CollegeOrUniversity', name: 'Utah Valley University' },
		{ '@type': 'CollegeOrUniversity', name: 'Brigham Young University' }
	],
	memberOf: { '@type': 'Organization', name: 'Forbes Technology Council' },
	homeLocation: { '@type': 'Place', name: 'Vancouver, WA' },
	knowsAbout: [
		'Internal Medicine',
		'Clinical Artificial Intelligence',
		'Machine Learning Generalization',
		'Clinical NLP'
	],
	sameAs: [
		'https://x.com/alexsheppert',
		'https://www.linkedin.com/in/alexander-sheppert-do-phd-mba-0b42571b8',
		'https://orcid.org/0000-0003-1407-1611',
		'https://councils.forbes.com/profile/Alexander-Sheppert-Founder-CTO-Resident-Internal-Medicine-Physician-Matic/7a750b68-cbe0-4865-b09a-84f88eb026cd',
		'https://github.com/shep-analytics'
	]
};

// The Person entity without '@context', for nesting inside another JSON-LD node.
const { '@context': _context, ...personEntity } = person;
export { personEntity };

export function jsonLdScript(obj) {
	const json = JSON.stringify(obj).replace(/</g, '\\u003c');
	return '<script type="application/ld+json">' + json + '<' + '/script>';
}
