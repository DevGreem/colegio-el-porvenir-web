import Image from "next/image";

export default function Logo() {
    return <Image
      src="/Colegio El Porvenir Logo.png"
      alt="Colegio El Porvenir Logo"
      width={64}
      height={64}
      className='rounded-full'
      priority
    />
}