/** Text that rolls up on hover of its link or button. The copy lives in CSS, so it is read out once. */
export default function Roll({ children }: { children: string }) {
  return (
    <span className="roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}
