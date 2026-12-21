import { GRADUATION_MONTH } from './graduation';

// Static HTML uses the degree timeline, so no-JavaScript crawlers do not
// receive an outdated student/graduate label. The hydrated page adds status.
export function syncGraduationMetadata(graduated: boolean): void {
  const status = graduated ? 'graduate' : 'student';
  const completion = graduated ? 'graduated' : 'expected graduation';
  const academic = `B.Tech Computer Science and Business Systems ${status} at Francis Xavier Engineering College (${completion}: ${GRADUATION_MONTH})`;
  const label = 'Mohamed Mydeen Shahabudeen M (Mohamed Mydeen)';

  document.querySelector('meta[name="description"]')?.setAttribute(
    'content',
    `Official portfolio of ${label}, a Full Stack Developer and ${academic}. Explore projects, internships, skills, and technical blog.`
  );
  document.querySelector('meta[property="og:description"]')?.setAttribute(
    'content',
    `Official portfolio of ${label}, a Full Stack Developer and ${academic}.`
  );

  const schema = document.querySelector('script[type="application/ld+json"]');
  if (!schema?.textContent) return;

  try {
    const data = JSON.parse(schema.textContent);
    const person = data['@graph']?.find(
      (entry: Record<string, unknown>) => entry['@type'] === 'Person' && entry['@id'] === 'https://mohamedmydeen.dev/#person'
    );
    if (person) {
      person.description = `${label} is a Full Stack Developer and ${academic}.`;
      schema.textContent = JSON.stringify(data);
    }
  } catch {
    // Keep existing structured data if it cannot be parsed.
  }
}
