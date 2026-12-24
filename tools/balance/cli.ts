/** `npm run balance` prints the balance table and fails if a limit is broken. */
import { HEROES } from '../../src/core/heroes';
import { simulate, type Report } from './simulate';

const seed = Number(process.argv[2] ?? 2026);
const pct = (x: number) => `${(x * 100).toFixed(1)}%`.padStart(6);
const problems: string[] = [];

function limit(label: string, value: number, low: number, high: number): void {
  const ok = value >= low && value <= high;
  if (!ok) problems.push(label);
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}: ${pct(value)} (limit ${pct(low)} to ${pct(high)})`);
}

function print(title: string, r: Report): void {
  console.log(`\n${title} (${r.games} drafts, seed ${seed})`);
  for (const h of HEROES) {
    console.log(`  ${h.name.padEnd(15)} ${h.style.padEnd(6)} ${h.badge.padEnd(8)} wins ${pct(r.heroWinRate[h.id])}  picked ${pct(r.heroPickRate[h.id])}`);
  }
  for (const [combo, rate] of Object.entries(r.comboWinRate)) {
    console.log(`  combo ${combo.padEnd(8)} wins ${pct(rate)}  seen in ${pct(r.comboShare[combo as keyof Report['comboShare']])} of teams`);
  }
  console.log(`  tied rooftops per match ${r.tiedRoofs.toFixed(2)}, clean sweeps ${pct(r.sweeps)}`);
}

const casual = simulate(['random', 'random'], 20_000, seed);
const careful = simulate(['careful', 'careful'], 3_000, seed);
const skill = [simulate(['careful', 'random'], 500, seed), simulate(['random', 'careful'], 500, seed)] as const;

print('Random against random', casual);
print('Careful against careful', careful);

console.log('\nLimits');
limit('first drafter wins, random play', casual.firstSeatWins, 0.4, 0.6);
limit('first drafter wins, careful play', careful.firstSeatWins, 0.42, 0.58);
limit('weakest hero, random play', Math.min(...Object.values(casual.heroWinRate)), 0.45, 1);
limit('strongest hero, random play', Math.max(...Object.values(casual.heroWinRate)), 0, 0.55);
limit('weakest hero, careful play', Math.min(...Object.values(careful.heroWinRate)), 0.42, 1);
limit('strongest hero, careful play', Math.max(...Object.values(careful.heroWinRate)), 0, 0.58);
limit('careful beats random', (skill[0].firstSeatWins + 1 - skill[1].firstSeatWins) / 2, 0.8, 1);

if (problems.length > 0) {
  console.error(`\n${problems.length} limit(s) broken.`);
  process.exit(1);
}
console.log('\nAll limits hold.');
