export default function UserProfile() {
  const profile = JSON.parse(localStorage.getItem("userProfile"));

  if (!profile || profile.visibility === "private") {
    return (
      <div className="p-4 text-gray-400">
        This profile is private.
      </div>
    );
  }

  return (
    <div className="w-80 bg-[#2b2d31] rounded-md overflow-hidden">
      <div className="bg-[#5865f2] h-20"></div>

      <div className="p-4 -mt-10">
        <div className="w-20 h-20 rounded-full bg-[#36393f] overflow-hidden border-4 border-[#2b2d31]">
          {profile.avatar && (
            <img src={profile.avatar} alt="avatar" />
          )}
        </div>

        <h2 className="mt-2 text-lg font-bold text-white">
          {profile.username}
        </h2>
        <p className="text-sm text-gray-400">{profile.status}</p>

        <p className="mt-3 text-gray-300 text-sm">
          {profile.bio}
        </p>
      </div>
    </div>
  );
}
