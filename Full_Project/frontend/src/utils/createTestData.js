// Script to create test delivery orders for testing Map and Live tracking pages
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002';

// Sample test orders with Sri Lankan locations
const testOrders = [
  {
    customerName: 'Nimal Perera',
    customerAddress: 'No. 123, Galle Road, Colombo 03',
    customerPhone: '+94 77 123 4567',
    orderItems: [
      { name: 'Fresh Carrots', quantity: 2, price: 250 },
      { name: 'Organic Tomatoes', quantity: 3, price: 150 }
    ],
    totalAmount: 950,
    status: 'Pending',
    deliveryLocation: {
      lat: 6.9147,
      lng: 79.8726,
      address: 'No. 123, Galle Road, Colombo 03'
    }
  },
  {
    customerName: 'Kamala Silva',
    customerAddress: 'No. 45, Kandy Road, Kadawatha',
    customerPhone: '+94 71 987 6543',
    orderItems: [
      { name: 'Red Onions', quantity: 5, price: 100 },
      { name: 'Green Beans', quantity: 2, price: 300 }
    ],
    totalAmount: 800,
    status: 'Assigned',
    assignedAgentId: 'AG001',
    deliveryLocation: {
      lat: 7.0072,
      lng: 79.9467,
      address: 'No. 45, Kandy Road, Kadawatha'
    }
  },
  {
    customerName: 'Sunil Fernando',
    customerAddress: 'No. 78, Main Street, Negombo',
    customerPhone: '+94 31 567 8901',
    orderItems: [
      { name: 'Fresh Fish', quantity: 1, price: 800 },
      { name: 'Coconut', quantity: 4, price: 200 }
    ],
    totalAmount: 1200,
    status: 'Out for Delivery',
    assignedAgentId: 'AG002',
    deliveryLocation: {
      lat: 7.2085,
      lng: 79.8358,
      address: 'No. 78, Main Street, Negombo'
    }
  },
  {
    customerName: 'Priya Wickramasinghe',
    customerAddress: 'No. 156, Temple Road, Kandy',
    customerPhone: '+94 81 234 5678',
    orderItems: [
      { name: 'Ceylon Tea', quantity: 2, price: 400 },
      { name: 'Honey', quantity: 1, price: 600 }
    ],
    totalAmount: 1400,
    status: 'Assigned',
    assignedAgentId: 'AG003',
    deliveryLocation: {
      lat: 7.2936,
      lng: 80.6413,
      address: 'No. 156, Temple Road, Kandy'
    }
  },
  {
    customerName: 'Ravi Gunasekara',
    customerAddress: 'No. 89, Beach Road, Galle',
    customerPhone: '+94 91 345 6789',
    orderItems: [
      { name: 'Fresh Prawns', quantity: 2, price: 1500 },
      { name: 'Crab', quantity: 1, price: 2000 }
    ],
    totalAmount: 5000,
    status: 'Pending',
    deliveryLocation: {
      lat: 6.0328,
      lng: 80.2167,
      address: 'No. 89, Beach Road, Galle'
    }
  }
];

const createTestOrders = async () => {
  console.log('Creating test delivery orders...');
  
  try {
    for (const order of testOrders) {
      console.log(`Creating order for ${order.customerName}...`);
      const response = await axios.post(`${API_BASE_URL}/api/delivery-orders`, order);
      console.log(`✅ Created order: ${response.data.data._id} for ${order.customerName}`);
    }
    console.log('\n🎉 All test orders created successfully!');
    console.log('\nYou can now:');
    console.log('1. Go to http://localhost:5173/delivery/orders to see all orders');
    console.log('2. Click "📍 Map" to view order location on map');
    console.log('3. Click "🔴 Live Track" for assigned/out for delivery orders to see live tracking');
    console.log('4. Test the full delivery workflow from map view to live tracking');
  } catch (error) {
    console.error('❌ Error creating test orders:', error.response?.data || error.message);
    console.log('\nMake sure your backend server is running on http://localhost:5002');
  }
};

// Also create test delivery agents if they don't exist
const createTestAgents = async () => {
  console.log('Creating test delivery agents...');
  
  const testAgents = [
    {
      agentId: 'AG001',
      name: 'John Delivery',
      email: 'john@delivery.com',
      phone: '+94 77 111 2233',
      vehicleType: 'Motorcycle',
      licenseNumber: 'DL123456',
      currentLocation: { lat: 6.9271, lng: 79.8612 },
      status: 'Active'
    },
    {
      agentId: 'AG002',
      name: 'Mary Courier',
      email: 'mary@delivery.com',
      phone: '+94 71 444 5566',
      vehicleType: 'Van',
      licenseNumber: 'DL789012',
      currentLocation: { lat: 7.2085, lng: 79.8358 },
      status: 'Active'
    },
    {
      agentId: 'AG003',
      name: 'David Express',
      email: 'david@delivery.com',
      phone: '+94 76 777 8899',
      vehicleType: 'Motorcycle',
      licenseNumber: 'DL345678',
      currentLocation: { lat: 7.2936, lng: 80.6413 },
      status: 'Active'
    }
  ];

  try {
    for (const agent of testAgents) {
      console.log(`Creating agent: ${agent.name}...`);
      const response = await axios.post(`${API_BASE_URL}/api/delivery-agents`, agent);
      console.log(`✅ Created agent: ${response.data.data.agentId} - ${agent.name}`);
    }
    console.log('✅ All test agents created successfully!');
  } catch (error) {
    console.error('❌ Error creating test agents:', error.response?.data || error.message);
  }
};

// Run the script
const main = async () => {
  console.log('🚀 Setting up test data for Map and Live tracking pages...\n');
  await createTestAgents();
  console.log('');
  await createTestOrders();
};

main();

export { createTestOrders, createTestAgents };