/** Rolls each digit into place like a car's odometer. Text such as "Free" is shown as it is. */
export function Odometer({ value }: { value: string }) {
  if (!/\d/.test(value)) return <>{value}</>;
  return (
    <span className="odo" data-m="odo">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {[...value].map((c, i) => /\d/.test(c)
          ? <span key={i} className="odo-digit"><span style={{ '--d': c, '--i': i } as React.CSSProperties}>0<br />1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9</span></span>
          : <span key={i}>{c}</span>)}
      </span>
    </span>
  );
}
