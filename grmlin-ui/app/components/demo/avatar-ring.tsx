import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/components/ui/avatar";

export default function AvatarRing() {
  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-10 ring-2 ring-ring ring-offset-2 ring-offset-background">
        <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
        <AvatarFallback className="rounded-none">VH</AvatarFallback>
      </Avatar>
      <Avatar className="size-10 ring-2 ring-green-500 ring-offset-2 ring-offset-background">
        <AvatarImage src="/avatars/lena.webp" alt="Victor Hale" />
        <AvatarFallback className="rounded-md">LO</AvatarFallback>
      </Avatar>
      <div className="bg-gradient-to-b from-emerald-400 to-primary rounded-full p-1">
        <Avatar className="size-10 ring-2 ring-background">
          <AvatarImage
            src="/avatars/victor.webp"
            alt="Victor Hale"
          />
          <AvatarFallback>KM</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
