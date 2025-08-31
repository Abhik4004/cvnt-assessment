const BASE_URL = "http://localhost:3000/api";

const testUser = {
  name: "Test User",
  email: "test@example.com",
  password: "password123",
};

const testActivity = {
  title: "Test Activity",
  description: "This is a test activity",
  date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
  capacity: 10,
};

let authToken = null;

async function makeRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    console.log(`${options.method || "GET"} ${endpoint}:`, response.status);
    if (response.ok) {
      console.log("✅ Success:", data);
    } else {
      console.log("❌ Error:", data);
    }

    return { response, data };
  } catch (error) {
    console.log(`❌ Request failed: ${error.message}`);
    return { response: null, data: null, error };
  }
}

// Test functions
async function testRegistration() {
  console.log("\n🔐 Testing User Registration...");
  const { data } = await makeRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(testUser),
  });

  if (data.user) {
    console.log("✅ User registered successfully");
  }
}

async function testLogin() {
  console.log("\n🔑 Testing User Login...");
  const { data } = await makeRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: testUser.email,
      password: testUser.password,
    }),
  });

  if (data.session) {
    authToken = data.session.access_token;
    console.log("✅ User logged in successfully");
  }
}

async function testGetActivities() {
  console.log("\n📋 Testing Get Activities...");
  await makeRequest("/activities");
}

async function testCreateActivity() {
  console.log("\n➕ Testing Create Activity...");
  if (!authToken) {
    console.log("❌ No auth token available");
    return;
  }

  const { data } = await makeRequest("/activities", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify(testActivity),
  });

  if (data.activity) {
    console.log("✅ Activity created successfully");
    return data.activity.id;
  }
}

async function testGetActivity(id) {
  console.log("\n🔍 Testing Get Single Activity...");
  await makeRequest(`/activities/${id}`);
}

async function testBookActivity(activityId) {
  console.log("\n📅 Testing Book Activity...");
  if (!authToken) {
    console.log("❌ No auth token available");
    return;
  }

  const { data } = await makeRequest("/bookings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      activityId: activityId,
    }),
  });

  if (data.booking) {
    console.log("✅ Activity booked successfully");
    return data.booking.id;
  }
}

async function testGetBookings() {
  console.log("\n📚 Testing Get User Bookings...");
  if (!authToken) {
    console.log("❌ No auth token available");
    return;
  }

  await makeRequest("/bookings", {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });
}

async function testCancelBooking(bookingId) {
  console.log("\n❌ Testing Cancel Booking...");
  if (!authToken) {
    console.log("❌ No auth token available");
    return;
  }

  await makeRequest(`/bookings/${bookingId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });
}

// Run all tests
async function runTests() {
  console.log("🚀 Starting API Tests...");

  try {
    await testRegistration();
    await testLogin();
    await testGetActivities();

    const activityId = await testCreateActivity();
    if (activityId) {
      await testGetActivity(activityId);

      const bookingId = await testBookActivity(activityId);
      if (bookingId) {
        await testGetBookings();
        await testCancelBooking(bookingId);
      }
    }

    console.log("\n🎉 All tests completed!");
  } catch (error) {
    console.error("\n💥 Test suite failed:", error);
  }
}

// Run tests if this file is executed directly
if (typeof window === "undefined") {
  // Node.js environment
  runTests();
} else {
  // Browser environment
  console.log("This script is designed to run in Node.js");
}
