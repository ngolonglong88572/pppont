import Image from 'next/image';

export default function Logo() {
  return <Image src="/econt-logo-bg-white.svg" alt="Еконт" width={120} height={28} priority />;
}
