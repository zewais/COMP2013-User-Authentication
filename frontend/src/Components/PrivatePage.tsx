import useAuth from "../hooks/useAuth";
export default function PrivatePage() {
  const { currentUser, handleLogout } = useAuth();
  return (
    <div>
      <h1>Welcome {currentUser?.username}</h1>
      <h2>This is your private page</h2>
      <button onClick={() => handleLogout()}>Logout</button>
    </div>
  );
}
