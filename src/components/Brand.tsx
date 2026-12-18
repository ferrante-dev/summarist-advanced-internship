import Image from "next/image";
import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Summarist homepage">
      <Image
        className="brand__image"
        src="/images/logo.png"
        alt="Summarist"
        width={200}
        height={46}
        style={{
          width: "100%",
          height: "auto",
          maxWidth: 200,
        }}
      />
    </Link>
  );
}
