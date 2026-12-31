import styles from './Stats.module.css';

/** Small labelled numbers for solo games, such as score and best. */
const Stats = ({ items }: { items: [label: string, value: string | number][] }) => (
  <dl className={styles.stats}>
    {items.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

export default Stats;
