import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/components/ui/avatar";

const avatars = [
  {
    src: "/avatars/kofi.webp",
    alt: "Kofi Mensah",
    fallback: "CN",
  },
  {
    src: "/avatars/lena.webp",
    alt: "Lena Ortiz",
    fallback: "LR",
  },
  {
    src: "/avatars/victor.webp",
    alt: "Victor Hale",
    fallback: "ER",
  },
  {
    src: "/avatars/lena.webp",
    alt: "Lena Ortiz",
    fallback: "DA",
  },
  {
    src: "/avatars/maya.webp",
    alt: "Maya Chen",
    fallback: "TB",
  },
  {
    src: "/avatars/kofi.webp",
    alt: "Kofi Mensah",
    fallback: "CN",
  },
  {
    src: "/avatars/lena.webp",
    alt: "Lena Ortiz",
    fallback: "LR",
  },
  {
    src: "/avatars/victor.webp",
    alt: "Victor Hale",
    fallback: "ER",
  },
  {
    src: "/avatars/lena.webp",
    alt: "Lena Ortiz",
    fallback: "DA",
  },
  {
    src: "/avatars/maya.webp",
    alt: "Maya Chen",
    fallback: "TB",
  },
];

const MAX_AVATARS = 5;

export default function AvatarGroup() {
  const visibleAvatars = avatars.slice(0, MAX_AVATARS).reverse();
  const numberOfHiddenAvatars = avatars.length - MAX_AVATARS;

  return (
    <div className="*:data-[slot=avatar]:ring-background flex flex-row-reverse *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:-ml-2 *:data-[slot=avatar]:last:ml-0 *:data-[slot=avatar]:first:-ml-1.5  *:data-[slot=avatar]:size-10">
      <Avatar>
        <AvatarFallback>+{numberOfHiddenAvatars}</AvatarFallback>
      </Avatar>
      {visibleAvatars.map((avatar, index) => (
        <Avatar key={`${avatar.alt}-${index}`}>
          <AvatarImage src={avatar.src} alt={avatar.alt} />
          <AvatarFallback>{avatar.fallback}</AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
