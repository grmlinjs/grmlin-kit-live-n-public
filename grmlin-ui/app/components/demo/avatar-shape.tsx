import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/components/ui/avatar";
import { Building, User } from "lucide-react";

export default function AvatarShape() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Avatar>
          <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
          <AvatarFallback>KM</AvatarFallback>
        </Avatar>
        <Avatar className="rounded-md">
          <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
          <AvatarFallback className="rounded-md">LO</AvatarFallback>
        </Avatar>
        <Avatar className="rounded-none">
          <AvatarImage src="/avatars/kofi.webp" alt="Kofi Mensah" />
          <AvatarFallback className="rounded-none">VH</AvatarFallback>
        </Avatar>
      </div>
      <div className="flex items-center gap-4">
        <Avatar>
          <AvatarFallback>KM</AvatarFallback>
        </Avatar>
        <Avatar className="rounded-md">
          <AvatarFallback className="rounded-md">
            <User className="size-4" />
          </AvatarFallback>
        </Avatar>
        <Avatar className="rounded-none">
          <AvatarFallback className="rounded-none">
            <Building className="size-4" />
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
