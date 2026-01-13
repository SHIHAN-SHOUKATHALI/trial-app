import { useState } from "react";

export default function AddCommentInput({
  post,
  userProfile,
  setCommunityPosts,
}) {
  const [text, setText] = useState("");

  const add = () => {
    if (!text.trim()) return;

    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: Date.now(),
                  author: userProfile,
                  text,
                },
              ],
            }
          : p
      )
    );

    setText("");
  };

  return (
    <input
      className="w-full mt-2 p-2 bg-[#40444b] rounded"
      placeholder="Add a comment..."
      value={text}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && add()}
    />
  );
}
