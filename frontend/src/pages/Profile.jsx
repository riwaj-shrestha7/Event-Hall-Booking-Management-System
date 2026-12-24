import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { uploadAvatar, removeAvatar } from "../api/profile";
import { uploadUrl } from "../utils/urls";

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [message, setMessage] = useState("");

  async function run(action) {
    try {
      const data = await action();
      updateUser(data.user);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("avatar", file);
    run(() => uploadAvatar(formData));
    event.target.value = "";
  }

  return (
    <main className="page">
      <h1>Your profile</h1>
      <p>{user.name}, {user.email}</p>
      {user.avatar_path ? (
        <img className="avatar-large" src={uploadUrl(user.avatar_path)} alt="Your profile" />
      ) : (
        <p>{user.role === "admin" ? "A picture is optional." : "Add a picture to continue."}</p>
      )}
      <label>
        Choose a JPG, PNG or WEBP (max 2 MB)
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
      </label>
      {user.role === "admin" && user.avatar_path && (
        <button type="button" onClick={() => run(removeAvatar)}>Remove picture</button>
      )}
      <button type="button" onClick={() => logout().catch((e) => setMessage(e.message))}>Log out</button>
      <p role="status">{message}</p>
    </main>
  );
}