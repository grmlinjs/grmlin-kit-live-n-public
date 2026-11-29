import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/components/ui/avatar";

export default function AvatarSize() {
  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-9">
        <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
        <AvatarFallback>KM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
        <AvatarFallback className="rounded-md">LO</AvatarFallback>
      </Avatar>
      <Avatar className="size-7">
        <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
        <AvatarFallback className="rounded-none">VH</AvatarFallback>
      </Avatar>
    </div>
  );
}
