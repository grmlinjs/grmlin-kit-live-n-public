import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/components/ui/avatar";

export default function AvatarDefault() {
  return (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
        <AvatarFallback>KM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="/avatars/lena.webp" alt="Lena Ortiz" />
        <AvatarFallback>LO</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage
          src="/avatars/victor.webp"
          alt="Victor Hale"
        />
        <AvatarFallback>VH</AvatarFallback>
      </Avatar>
    </div>
  );
}
