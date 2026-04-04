async function test() {
  const email = 'duplicate@example.com';
  const signup = async () => {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test',
        email: email,
        password: 'password',
        role: 'farmer'
      })
    });
    return response;
  };

  console.log('--- First Signup ---');
  let res1 = await signup();
  console.log('Status:', res1.status);
  console.log('--- Second Signup (Duplicate) ---');
  let res2 = await signup();
  console.log('Status:', res2.status);
  console.log('Response:', await res2.json());
}
test();
