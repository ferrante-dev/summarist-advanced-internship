import Link from "next/link";
import { FiBookOpen } from "react-icons/fi";

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Summarist home">
      <span className="brand__mark">
        <FiBookOpen />
      </span>
      <span>
        summarist
        <span className="brand__dot">.</span>
      </span>
    </Link>
  );
}
