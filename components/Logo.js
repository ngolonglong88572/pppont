import Image from 'next/image';
export default function Logo({ dark }) {
  // if you have both a white and a blue variant:
  const src = dark ? '/ekont-logo-blue.svg' : '/ekont-logo-white.svg';
  return <Image src={src} alt="Еконт" width={120} height={28} priority />;
}
