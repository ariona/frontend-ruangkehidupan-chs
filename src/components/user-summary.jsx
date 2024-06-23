import sha256 from "crypto-js/sha256";
import { MapPin } from "lucide-react";
import { SquareUser } from "lucide-react";
import { Phone } from "lucide-react";
import { Mail } from "lucide-react";

export default function UserSummary({user}) {
  return (
    <div className="p-4 mb-4 bg-white flex gap-4 border-b">
      <img className="w-12 h-12 aspect-square rounded-full" src={user.avatar ?? `https://www.gravatar.com/avatar/${sha256(user.email)}?d=retro&r=6}`} alt="" />
      <div className="flex-1 flex flex-col gap-2">
        <h2 className="font-[500] mb-1">{user.name}</h2>
        <div className="text-slate-600 text-sm flex gap-2 items-center">
          {
            user.email && <a href={`mailto:${user.email}`} className="flex gap-2 leading-none">
              <Mail size={16} className="text-slate-400" />
              {user.email}
            </a>
          }
          {
            user.phone && <a href={`https://wa.me/${user.phone}`} target="_blank" className="flex gap-2 leading-none">
              <Phone size={16} className="text-slate-400" />
              {user.phone}
            </a>
          }
        </div>
        <div className="text-slate-600 text-sm flex gap-2 items-center">
          {
            user.gender && <div className="flex gap-2 leading-none">
              <SquareUser size={16} className="text-slate-400" />
              {user.gender == 'L' ? 'Ikhwan' : 'Akhwat'}
            </div>
          }
          {
            user.domicile && <div className="flex gap-2 leading-none">
              <MapPin size={16} className="text-slate-400" />
              {[user.domicile.domicile.city_type, user.domicile.domicile.city_name].join(' ')} – {user.domicile.domicile.province_name}
            </div>
          }
        </div>
      </div>
    </div>
  )
}