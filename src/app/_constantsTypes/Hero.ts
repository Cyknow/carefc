import { StaticImageData } from 'next/image';
import grantImg from "../../../public/C download.png";
import greenhouseImg from "../../../public/C1 download (2).jpg";
import humanitarianImg from "../../../public/C2 download.png";
import scholarshipImg from "../../../public/bird-8788491_1280.jpg";

export interface HeroSlide {
  title: string;
  img: StaticImageData;
  path: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  { title: "Grants & Empowerment", img: grantImg, path: "/grants" },
  { title: "Greenhouse", img: greenhouseImg, path: "/greenhouse" },
  { title: "Humanitarian Aids", img: humanitarianImg, path: "/humanitarian" },
  { title: "Scholarships & Skills", img: scholarshipImg, path: "/scholarships" },
];