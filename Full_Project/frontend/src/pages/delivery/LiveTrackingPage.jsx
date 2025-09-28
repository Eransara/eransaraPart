import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';

// Custom marker icons with location pin style
const startIcon = L.divIcon({
  className: 'custom-marker start-marker',
  html: `
    <div style="
      background: #10B981; 
      border-radius: 50%; 
      width: 40px; 
      height: 40px; 
      display: flex; 
      align-items: center; 
      justify-content: center;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    ">
      <span style="color: white; font-weight: bold; font-size: 12px;">S</span>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

const currentLocationIcon = L.divIcon({
  className: 'custom-marker current-marker',
  html: `
    <div style="
      background: #3B82F6; 
      border-radius: 50%; 
      width: 40px; 
      height: 40px; 
      display: flex; 
      align-items: center; 
      justify-content: center;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      animation: pulse 2s infinite;
    ">
      <span style="color: white; font-weight: bold; font-size: 12px;">📍</span>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

const destinationIcon = L.divIcon({
  className: 'custom-marker destination-marker',
  html: `
    <div style="
      background: #EF4444; 
      border-radius: 50%; 
      width: 40px; 
      height: 40px; 
      display: flex; 
      align-items: center; 
      justify-content: center;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    ">
      <span style="color: white; font-weight: bold; font-size: 12px;">🏠</span>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40]
});

function LiveTrackingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [activeTab, setActiveTab] = useState("tracking");
  const [loading, setLoading] = useState(true);

  const [trackingSteps, setTrackingSteps] = useState([
    { 
      status: 'Order Confirmed', 
      description: 'Order has been confirmed and is being prepared',
      coordinates: [6.9271, 79.8612] // Default Colombo center
    },
    { 
      status: 'Out for Delivery', 
      description: 'Delivery agent has picked up the order',
      coordinates: [6.9311, 79.8652] // Default slightly moved
    },
    { 
      status: 'Near Destination', 
      description: 'Delivery agent is approaching your location',
      coordinates: [6.9351, 79.8692] // Default further moved
    },
    { 
      status: 'Delivered', 
      description: 'Order has been successfully delivered',
      coordinates: [6.9391, 79.8732] // Default final destination
    }
  ]);

  useEffect(() => {
    fetchOrder();
    // Simulate live tracking updates - slower for better user experience
    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < trackingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 20000); // Update every 20 seconds for more realistic tracking

    return () => clearInterval(interval);
  }, [orderId]);

  // Function to geocode address to coordinates
  const geocodeAddress = async (address) => {
    try {
      console.log('Geocoding address:', address);
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`);
      const data = await response.json();
      
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        console.log('Geocoded coordinates:', { lat, lng });
        return [lat, lng];
      } else {
        console.log('No geocoding results, using default coordinates');
        return null;
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  // Function to generate realistic tracking steps based on destination
  const generateTrackingSteps = (destinationCoords) => {
    const startCoords = [6.9271, 79.8612]; // Colombo center as starting point
    
    // Calculate intermediate points between start and destination
    const latDiff = destinationCoords[0] - startCoords[0];
    const lngDiff = destinationCoords[1] - startCoords[1];
    
    return [
      { 
        status: 'Order Confirmed', 
        description: 'Order has been confirmed and is being prepared',
        coordinates: startCoords
      },
      { 
        status: 'Out for Delivery', 
        description: 'Delivery agent has picked up the order',
        coordinates: [
          startCoords[0] + latDiff * 0.3,
          startCoords[1] + lngDiff * 0.3
        ]
      },
      { 
        status: 'Near Destination', 
        description: 'Delivery agent is approaching your location',
        coordinates: [
          startCoords[0] + latDiff * 0.7,
          startCoords[1] + lngDiff * 0.7
        ]
      },
      { 
        status: 'Delivered', 
        description: 'Order has been successfully delivered',
        coordinates: destinationCoords
      }
    ];
  };

  const fetchOrder = async () => {
    try {
      console.log('Live tracking - Fetching order with ID:', orderId);
      const response = await axios.get(`/api/delivery-orders/${orderId}`);
      console.log('✅ Live tracking - Fetched order data successfully:', response.data);
      
      let orderData;
      // Handle different response formats
      if (response.data.success && response.data.data) {
        orderData = response.data.data;
      } else if (response.data.data) {
        orderData = response.data.data;
      } else {
        orderData = response.data;
      }
      
      // Ensure we have the real order data
      if (orderData && orderData._id && orderData.customerName && orderData.customerAddress) {
        console.log('✅ Live tracking - Real order data found:', {
          id: orderData._id,
          customer: orderData.customerName,
          address: orderData.customerAddress,
          phone: orderData.customerPhone,
          status: orderData.status
        });
        
        setOrder(orderData);
        
        // Get destination coordinates and update tracking steps
        let destinationCoords = null;
        const deliveryAddr = orderData.customerAddress || orderData.deliveryAddress || orderData.address;
        console.log('📍 Live tracking - Using delivery address:', deliveryAddr);
        
        if (orderData.deliveryLocation?.lat && orderData.deliveryLocation?.lng) {
          console.log('📍 Live tracking - Using stored coordinates');
          destinationCoords = [orderData.deliveryLocation.lat, orderData.deliveryLocation.lng];
        } else if (deliveryAddr) {
          console.log('🌍 Live tracking - Geocoding address:', deliveryAddr);
          destinationCoords = await geocodeAddress(deliveryAddr);
        }
        
        if (destinationCoords) {
          const steps = generateTrackingSteps(destinationCoords);
          setTrackingSteps(steps);
          console.log('✅ Live tracking - Generated steps with destination:', destinationCoords);
        }
      } else {
        throw new Error('Invalid order data received');
      }
      
    } catch (error) {
      console.error('❌ Live tracking - Error fetching delivery order:', error);
      console.error('❌ Live tracking - Error details:', error.response?.data || error.message);
      
      // Try to get order from the list of all delivery orders
      try {
        console.log('🔄 Live tracking - Trying to fetch from all delivery orders...');
        const allOrdersResponse = await axios.get(`/api/delivery-orders`);
        console.log('📝 Live tracking - All orders response:', allOrdersResponse.data);
        
        // Find the specific order
        const orders = allOrdersResponse.data.data || allOrdersResponse.data || [];
        const foundOrder = orders.find(order => 
          order._id === orderId || 
          order.orderId === orderId ||
          order.id === orderId
        );
        
        if (foundOrder && foundOrder.customerName && foundOrder.customerAddress) {
          console.log('✅ Live tracking - Found real order in list:', {
            id: foundOrder._id,
            customer: foundOrder.customerName,
            address: foundOrder.customerAddress,
            phone: foundOrder.customerPhone
          });
          
          setOrder(foundOrder);
          
          const deliveryAddr = foundOrder.customerAddress || foundOrder.deliveryAddress || foundOrder.address;
          if (deliveryAddr) {
            console.log('🌍 Live tracking - Geocoding found order address:', deliveryAddr);
            const destinationCoords = await geocodeAddress(deliveryAddr);
            if (destinationCoords) {
              console.log('✅ Live tracking - Geocoded coordinates:', destinationCoords);
              const steps = generateTrackingSteps(destinationCoords);
              setTrackingSteps(steps);
            }
          }
        } else {
          throw new Error('Order not found in delivery orders list');
        }
        
      } catch (fallbackError) {
        console.error('❌ Live tracking - Fallback also failed:', fallbackError);
        
        // Last resort: Try regular orders endpoint
        try {
          console.log('🔄 Live tracking - Final fallback: trying regular orders...');
          const regularOrdersResponse = await axios.get(`/api/orders`);
          const regularOrders = regularOrdersResponse.data.list || regularOrdersResponse.data.data || [];
          const foundRegularOrder = regularOrders.find(order => 
            order._id === orderId || 
            order.orderId === orderId ||
            order.id === orderId
          );
          
          if (foundRegularOrder) {
            console.log('✅ Live tracking - Found in regular orders:', foundRegularOrder);
            setOrder(foundRegularOrder);
            
            const deliveryAddr = foundRegularOrder.address || foundRegularOrder.customerAddress || foundRegularOrder.customerName;
            if (deliveryAddr) {
              const destinationCoords = await geocodeAddress(deliveryAddr);
              if (destinationCoords) {
                const steps = generateTrackingSteps(destinationCoords);
                setTrackingSteps(steps);
              }
            }
          } else {
            throw new Error('Order not found anywhere');
          }
        } catch (finalError) {
          console.error('❌ Live tracking - All attempts failed, using minimal sample data');
          // Create sample with the orderId but make it clear it's sample data
          const sampleOrder = {
            _id: orderId,
            customerName: 'Order Not Found',
            customerAddress: 'Unable to load address',
            customerPhone: 'N/A',
            status: 'Unknown',
            items: ['Data unavailable'],
            totalAmount: 0,
            assignedAgent: {
              name: 'Unknown Agent',
              phone: 'N/A'
            }
          };
          setOrder(sampleOrder);
          // Set default tracking steps
          const defaultSteps = generateTrackingSteps([6.9271, 79.8612]);
          setTrackingSteps(defaultSteps);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteDelivery = async () => {
    try {
      await axios.put(`/api/delivery-orders/${orderId}`, {
        status: 'Delivered'
      });
      setCurrentStep(trackingSteps.length - 1);
      // Navigate back after a short delay
      setTimeout(() => {
        navigate('/delivery');
      }, 3000);
    } catch (error) {
      console.error('Error completing delivery:', error);
      // Complete anyway for demo
      setCurrentStep(trackingSteps.length - 1);
      setTimeout(() => {
        navigate('/delivery');
      }, 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading live tracking...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Order not found</h2>
          <button 
            onClick={() => navigate('/delivery')} 
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  const currentCoordinates = trackingSteps[currentStep]?.coordinates || trackingSteps[0].coordinates;
  const allCoordinates = trackingSteps.slice(0, currentStep + 1).map(step => step.coordinates);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => navigate('/delivery')}
                className="flex items-center text-gray-600 hover:text-gray-800 mb-2"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Orders
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Live Tracking</h1>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("tracking")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "tracking" 
                    ? "border-green-500 text-green-600" 
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Live Tracking
              </button>
              <button
                onClick={() => setActiveTab("details")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "details" 
                    ? "border-green-500 text-green-600" 
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Order Details
              </button>
            </nav>
          </div>
        </div>

        {activeTab === "tracking" && (
          <div className="space-y-6">
            {/* Current Status Card */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Current Status</h2>
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                  currentStep >= 3 ? 'bg-green-100 text-green-800' :
                  currentStep >= 1 ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {trackingSteps[currentStep]?.status}
                </span>
              </div>
              <p className="text-gray-600">{trackingSteps[currentStep]?.description}</p>
              
              {order.assignedAgent && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-2">Delivery Agent</h3>
                  <p className="text-sm text-gray-600">Name: {order.assignedAgent.name}</p>
                  <p className="text-sm text-gray-600">Phone: {order.assignedAgent.phone}</p>
                </div>
              )}
            </div>

            {/* Map */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="h-96 md:h-[400px]">
                <MapContainer 
                  center={currentCoordinates} 
                  zoom={14} 
                  style={{ height: "100%", width: "100%" }}
                  scrollWheelZoom={true}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  />
                  
                  {/* Route Polyline */}
                  {allCoordinates.length > 1 && (
                    <Polyline 
                      positions={allCoordinates} 
                      color="#3B82F6" 
                      weight={4}
                      opacity={0.7}
                    />
                  )}
                  
                  {/* Start Marker */}
                  <Marker position={trackingSteps[0].coordinates} icon={startIcon}>
                    <Popup>
                      <div className="text-center">
                        <strong className="block text-green-700">Starting Point</strong>
                        <p className="text-sm text-gray-600">Order pickup location</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* Current Location Marker */}
                  <Marker position={currentCoordinates} icon={currentLocationIcon}>
                    <Popup>
                      <div className="text-center">
                        <strong className="block text-blue-700">Current Location</strong>
                        <p className="text-sm text-gray-600">{trackingSteps[currentStep]?.status}</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* Destination Marker */}
                  <Marker position={trackingSteps[trackingSteps.length - 1].coordinates} icon={destinationIcon}>
                    <Popup>
                      <div className="text-center">
                        <strong className="block text-red-700">Destination</strong>
                        <p className="text-sm text-gray-600">{order.customerAddress || order.deliveryAddress || order.address}</p>
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Delivery Progress</h3>
              <div className="space-y-4">
                {trackingSteps.map((step, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      index <= currentStep 
                        ? 'bg-green-500 text-white' 
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {index <= currentStep ? '✓' : index + 1}
                    </div>
                    <div className="flex-grow">
                      <p className={`font-medium ${
                        index <= currentStep ? 'text-gray-800' : 'text-gray-500'
                      }`}>
                        {step.status}
                      </p>
                      <p className={`text-sm ${
                        index <= currentStep ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {step.description}
                      </p>
                    </div>
                    {index === currentStep && (
                      <div className="flex-shrink-0">
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                          Current
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {currentStep < trackingSteps.length - 1 ? (
                <button 
                  onClick={() => setCurrentStep(prev => Math.min(prev + 1, trackingSteps.length - 1))}
                  className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  Update Progress
                </button>
              ) : (
                <button 
                  onClick={handleCompleteDelivery}
                  className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  Mark as Delivered
                </button>
              )}
              <button 
                onClick={() => navigate('/delivery')}
                className="bg-gray-500 text-white px-8 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
              >
                Back to Orders
              </button>
            </div>
          </div>
        )}

        {activeTab === "details" && order && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-semibold text-gray-800">{order._id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Customer Name</p>
                  <p className="font-semibold text-gray-800">{order.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Delivery Address</p>
                  <p className="font-semibold text-gray-800">{order.customerAddress || order.deliveryAddress || order.address || 'Address not available'}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Current Status</p>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'Out for Delivery' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'Assigned' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="font-semibold text-gray-800">LKR {order.totalAmount?.toLocaleString() || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Items</p>
                  <div className="font-semibold text-gray-800">
                    {order.items ? (
                      Array.isArray(order.items) ? (
                        order.items.map((item, index) => (
                          <div key={index} className="text-sm">• {item}</div>
                        ))
                      ) : (
                        <div className="text-sm">{order.items}</div>
                      )
                    ) : (
                      <div className="text-sm text-gray-500">No items listed</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
}

export default LiveTrackingPage;