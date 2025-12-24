function EmployeeProfile({ profile }) {
  return (
    <div>
      <h2>Profile Details</h2>
      <p><strong>Name:</strong> {profile?.name}</p>
      <p><strong>Password:</strong> {profile?.password}</p>
      <p><strong>Token Issued:</strong> {profile?.iat}</p>
      <p><strong>Expires:</strong> {profile?.exp}</p>
    </div>
  );
}

export default EmployeeProfile;
