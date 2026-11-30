export default function Footer({ right }) {
  return (
    <footer>
      <p>© {new Date().getFullYear()} Umi Nur Jannahtillah.</p>
      <p>{right}</p>
    </footer>
  );
}
