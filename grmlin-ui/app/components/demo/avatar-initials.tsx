import { Avatar, AvatarFallback } from "@/registry/components/ui/avatar";

export default function AvatarInitials() {
  return (
    <div className="flex items-center gap-4">
      <Avatar>
        <AvatarFallback>KM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>L</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>VH</AvatarFallback>
      </Avatar>
    </div>
  );
}
