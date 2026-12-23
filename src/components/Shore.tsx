import Sea from "./Sea";

/** After the last project the sun goes under and the rest of the home page reads by night, over the same water. */
export default function Shore({ children }: { children: React.ReactNode }) {
  return (
    <div className="shore" data-sea>
      <div className="shore-layer">
        <Sea className="shore-sea" tone="#b98583" from={[0.7, -0.03]} to={[0.62, -0.16]} horizon={0.2} stars={1} />
      </div>
      {children}
    </div>
  );
}
