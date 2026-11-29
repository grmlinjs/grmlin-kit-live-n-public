import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/components/ui/avatar";

export default function AvatarDemo() {
  return (
    <div className="flex flex-row flex-wrap items-center gap-12">
      <Avatar>
        <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
        <AvatarFallback>KM</AvatarFallback>
      </Avatar>

      <Avatar className="rounded-lg">
        <AvatarImage
          src="/avatars/victor.webp"
          alt="Victor Hale"
        />
        <AvatarFallback>VH</AvatarFallback>
      </Avatar>

      <div className="*:data-[slot=avatar]:ring-background flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:grayscale">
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
    </div>
  );
}
