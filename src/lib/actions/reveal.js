// Adds the `in` class the first time the node scrolls into view. The hidden
// states live in app.css and only apply under `html.js`, so content is never
// stranded invisible without scripting or with reduced motion.
let observer;
const callbacks = new WeakMap();

function getObserver() {
	if (observer) return observer;
	observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add('in');
				observer.unobserve(entry.target);
				callbacks.get(entry.target)?.();
			}
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
	);
	return observer;
}

export function reveal(node, onEnter) {
	if (typeof IntersectionObserver === 'undefined') {
		node.classList.add('in');
		return {};
	}
	if (typeof onEnter === 'function') callbacks.set(node, onEnter);
	const io = getObserver();
	io.observe(node);
	return {
		destroy() {
			io.unobserve(node);
		}
	};
}
