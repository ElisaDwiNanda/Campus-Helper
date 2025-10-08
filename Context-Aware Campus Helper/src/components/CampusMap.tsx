import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  MapPin, 
  Search, 
  ExternalLink, 
  Building2, 
  Coffee, 
  Car,
  BookOpen,
  Home,
  GraduationCap,
  Utensils,
  Trophy,
  Hospital,
  Wifi,
  Banknote,
  ShoppingBag,
  Trees,
  Zap,
  Users
} from 'lucide-react';

interface CampusLocation {
  id: string;
  name: string;
  category: 'fakultas' | 'fasilitas' | 'area-mahasiswa' | 'layanan' | 'komersial';
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export function CampusMap() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'fakultas' | 'fasilitas' | 'area-mahasiswa' | 'layanan' | 'komersial'>('all');
  const [selectedLocation, setSelectedLocation] = useState<CampusLocation | null>(null);

  // Data lokasi kampus yang diperluas - Universitas Sriwijaya
  const campusLocations: CampusLocation[] = [
    // Fakultas (15 lokasi)
    { 
      id: 'f1', name: 'Fakultas Teknik', category: 'fakultas', 
      address: 'Jl. Raya Palembang-Prabumulih KM. 32, Indralaya',
      coordinates: { lat: -3.217091862819794, lng: 104.646144495334 }, 
      description: 'Fakultas Teknik dengan program studi Teknik Sipil, Mesin, Elektro, dan Kimia',
      icon: Building2, color: '#3b82f6'
    },
    { 
      id: 'f2', name: 'Fakultas MIPA', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9765, lng: 104.7730 },
      description: 'Fakultas Matematika dan Ilmu Pengetahuan Alam',
      icon: GraduationCap, color: '#3b82f6'
    },
    { 
      id: 'f3', name: 'Fakultas Ekonomi', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya', 
      coordinates: { lat: -2.9755, lng: 104.7720 },
      description: 'Fakultas Ekonomi dan Bisnis dengan program Akuntansi, Manajemen, dan Ekonomi',
      icon: Banknote, color: '#3b82f6'
    },
    { 
      id: 'f4', name: 'Fakultas Hukum', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9750, lng: 104.7715 },
      description: 'Fakultas Hukum dengan program studi Ilmu Hukum',
      icon: BookOpen, color: '#3b82f6'
    },
    { 
      id: 'f5', name: 'Fakultas Kedokteran', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9745, lng: 104.7740 },
      description: 'Fakultas Kedokteran dengan program Kedokteran Umum dan Spesialis',
      icon: Hospital, color: '#3b82f6'
    },
    { 
      id: 'f6', name: 'Fakultas Pertanian', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9770, lng: 104.7735 },
      description: 'Fakultas Pertanian dengan program Agronomi, Kehutanan, dan Perikanan',
      icon: Trees, color: '#3b82f6'
    },
    { 
      id: 'f7', name: 'Fakultas Ilmu Sosial dan Politik', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9740, lng: 104.7725 },
      description: 'FISIP dengan program Ilmu Politik, Sosiologi, dan Hubungan Internasional',
      icon: Users, color: '#3b82f6'
    },
    { 
      id: 'f8', name: 'Fakultas Keguruan dan Ilmu Pendidikan', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9775, lng: 104.7720 },
      description: 'FKIP dengan program pendidikan berbagai bidang studi',
      icon: GraduationCap, color: '#3b82f6'
    },
    { 
      id: 'f9', name: 'Fakultas Ilmu Komputer', category: 'fakultas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9735, lng: 104.7730 },
      description: 'Fasilkom dengan program Teknik Informatika dan Sistem Informasi',
      icon: Zap, color: '#3b82f6'
    },

    // Fasilitas Akademik (10 lokasi)
    { 
      id: 'a1', name: 'Perpustakaan Pusat', category: 'fasilitas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9758, lng: 104.7724 },
      description: 'Perpustakaan utama dengan koleksi buku, jurnal, dan e-resources',
      icon: BookOpen, color: '#10b981'
    },
    { 
      id: 'a2', name: 'Laboratorium Terpadu', category: 'fasilitas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9762, lng: 104.7728 },
      description: 'Laboratorium penelitian dan praktikum multidisiplin',
      icon: Building2, color: '#10b981'
    },
    { 
      id: 'a3', name: 'Auditorium Utama', category: 'fasilitas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9750, lng: 104.7735 },
      description: 'Auditorium untuk seminar, wisuda, dan acara besar',
      icon: Building2, color: '#10b981'
    },
    { 
      id: 'a4', name: 'Pusat Komputer', category: 'fasilitas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9765, lng: 104.7715 },
      description: 'Pusat layanan IT dan laboratorium komputer',
      icon: Zap, color: '#10b981'
    },
    { 
      id: 'a5', name: 'Gedung Rektorat', category: 'fasilitas',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9760, lng: 104.7722 },
      description: 'Kantor rektorat dan administrasi pusat universitas',
      icon: Building2, color: '#10b981'
    },

    // Area Mahasiswa (8 lokasi)
    { 
      id: 'm1', name: 'Student Center', category: 'area-mahasiswa',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9762, lng: 104.7728 },
      description: 'Pusat kegiatan mahasiswa, organisasi, dan layanan kemahasiswaan',
      icon: Users, color: '#f59e0b'
    },
    { 
      id: 'm2', name: 'Asrama Putra A', category: 'area-mahasiswa',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9770, lng: 104.7740 },
      description: 'Asrama mahasiswa putra dengan fasilitas lengkap',
      icon: Home, color: '#f59e0b'
    },
    { 
      id: 'm3', name: 'Asrama Putri B', category: 'area-mahasiswa',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9780, lng: 104.7745 },
      description: 'Asrama mahasiswa putri dengan fasilitas lengkap',
      icon: Home, color: '#f59e0b'
    },
    { 
      id: 'm4', name: 'Gedung Olahraga', category: 'area-mahasiswa',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9750, lng: 104.7735 },
      description: 'Fasilitas olahraga, gym, dan kegiatan fisik mahasiswa',
      icon: Trophy, color: '#f59e0b'
    },
    { 
      id: 'm5', name: 'Lapangan Sepak Bola', category: 'area-mahasiswa',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9740, lng: 104.7750 },
      description: 'Lapangan sepak bola untuk olahraga dan event mahasiswa',
      icon: Trophy, color: '#f59e0b'
    },
    { 
      id: 'm6', name: 'Pusat Kesenian', category: 'area-mahasiswa',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9755, lng: 104.7710 },
      description: 'Gedung untuk kegiatan seni, budaya, dan kreativitas mahasiswa',
      icon: Users, color: '#f59e0b'
    },

    // Layanan (6 lokasi)
    { 
      id: 'l1', name: 'Poliklinik Kampus', category: 'layanan',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9765, lng: 104.7742 },
      description: 'Layanan kesehatan untuk civitas akademika',
      icon: Hospital, color: '#ef4444'
    },
    { 
      id: 'l2', name: 'Bank ATM Center', category: 'layanan',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9758, lng: 104.7718 },
      description: 'Pusat ATM berbagai bank untuk kemudahan transaksi',
      icon: Banknote, color: '#ef4444'
    },
    { 
      id: 'l3', name: 'Kantor Pos', category: 'layanan',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9752, lng: 104.7738 },
      description: 'Layanan pos dan ekspedisi',
      icon: Building2, color: '#ef4444'
    },
    { 
      id: 'l4', name: 'Security Post', category: 'layanan',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9748, lng: 104.7712 },
      description: 'Pos keamanan utama kampus',
      icon: Building2, color: '#ef4444'
    },

    // Komersial (7 lokasi)
    { 
      id: 'c1', name: 'Kantin Pusat', category: 'komersial',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9763, lng: 104.7722 },
      description: 'Food court utama dengan berbagai pilihan makanan',
      icon: Utensils, color: '#8b5cf6'
    },
    { 
      id: 'c2', name: 'Warung Makan Timur', category: 'komersial',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9757, lng: 104.7748 },
      description: 'Area warung makan di sisi timur kampus',
      icon: Coffee, color: '#8b5cf6'
    },
    { 
      id: 'c3', name: 'Toko Fotokopi & ATK', category: 'komersial',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9768, lng: 104.7717 },
      description: 'Layanan fotokopi, print, dan alat tulis kantor',
      icon: ShoppingBag, color: '#8b5cf6'
    },
    { 
      id: 'c4', name: 'Kafe Student', category: 'komersial',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9742, lng: 104.7743 },
      description: 'Kafe modern dengan WiFi untuk belajar dan diskusi',
      icon: Coffee, color: '#8b5cf6'
    },
    { 
      id: 'c5', name: 'Minimarket', category: 'komersial',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9773, lng: 104.7732 },
      description: 'Minimarket untuk kebutuhan sehari-hari mahasiswa',
      icon: ShoppingBag, color: '#8b5cf6'
    },
    { 
      id: 'c6', name: 'Area Parkir Utama', category: 'komersial',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9745, lng: 104.7715 },
      description: 'Tempat parkir kendaraan bermotor utama',
      icon: Car, color: '#8b5cf6'
    },
    { 
      id: 'c7', name: 'Area Parkir Motor', category: 'komersial',
      address: 'Kampus Indralaya, Universitas Sriwijaya',
      coordinates: { lat: -2.9775, lng: 104.7725 },
      description: 'Area parkir khusus sepeda motor',
      icon: Car, color: '#8b5cf6'
    }
  ];

  // Categories for filtering
  const categories = [
    { key: 'all', label: 'Semua Lokasi', count: campusLocations.length },
    { key: 'fakultas', label: 'Fakultas', count: campusLocations.filter(l => l.category === 'fakultas').length },
    { key: 'fasilitas', label: 'Fasilitas', count: campusLocations.filter(l => l.category === 'fasilitas').length },
    { key: 'area-mahasiswa', label: 'Area Mahasiswa', count: campusLocations.filter(l => l.category === 'area-mahasiswa').length },
    { key: 'layanan', label: 'Layanan', count: campusLocations.filter(l => l.category === 'layanan').length },
    { key: 'komersial', label: 'Komersial', count: campusLocations.filter(l => l.category === 'komersial').length }
  ];

  // Filter locations
  const filteredLocations = campusLocations.filter(location => {
    const matchesCategory = selectedCategory === 'all' || location.category === selectedCategory;
    const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Google My Maps embed URL - Ini bisa diupdate dengan My Maps yang sudah dibuat
  const getMyMapsEmbedUrl = () => {
    // Contoh Google My Maps embed - ganti dengan URL My Maps yang sebenarnya
    // Format: https://www.google.com/maps/d/embed?mid=YOUR_MAP_ID
    return "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7977.454863080229!2d104.77!3d-2.976!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zIsKwNTgnMzMuNiJTIDEwNMKwNDYnMjEuNCJF!5e0!3m2!1sen!2sid!4v1";
  };

  // Handle location select
  const handleLocationSelect = (location: CampusLocation) => {
    setSelectedLocation(location);
    
    // Show toast notification
    import('sonner@2.0.3').then(({ toast }) => {
      toast.success(`📍 ${location.name}`, {
        description: location.description,
        duration: 4000
      });
    });
  };

  // Get directions
  const getDirections = (location: CampusLocation) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${location.coordinates.lat},${location.coordinates.lng}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="flex items-center justify-center gap-3 text-3xl md:text-4xl font-bold text-gray-800">
            <MapPin className="w-8 h-8 md:w-10 md:h-10 text-blue-600" />
            📍 Campus Map – Universitas Sriwijaya
          </h1>
          <p className="text-gray-600 text-lg">
            Temukan lokasi penting di sekitar kampus dengan mudah.
          </p>
        </div>

        {/* Search Bar */}
        <Card className="bg-white/80 backdrop-blur-sm border-blue-100 shadow-lg">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Cari fakultas, fasilitas, atau lokasi lainnya..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white border-blue-200 focus:border-blue-400 text-lg h-12"
              />
            </div>
          </CardContent>
        </Card>

        {/* Main Content - Split Layout */}
        <div className="grid lg:grid-cols-12 gap-6">
          
          {/* Left Panel - Location List */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Category Filters */}
            <Card className="bg-white/90 backdrop-blur-sm border-blue-100 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Filter Kategori</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {categories.map((category) => (
                  <Button
                    key={category.key}
                    variant={selectedCategory === category.key ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.key as any)}
                    className={`w-full justify-between text-left ${
                      selectedCategory === category.key 
                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                        : 'bg-white hover:bg-blue-50 border-blue-200'
                    }`}
                  >
                    <span>{category.label}</span>
                    <Badge variant="secondary" className="ml-2">
                      {category.count}
                    </Badge>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Location List */}
            <Card className="bg-white/90 backdrop-blur-sm border-blue-100 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>Daftar Lokasi</span>
                  <Badge variant="outline" className="text-blue-600 border-blue-200">
                    {filteredLocations.length} lokasi
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {filteredLocations.map((location) => (
                    <div
                      key={location.id}
                      className={`campus-location-card p-3 rounded-lg border cursor-pointer ${
                        selectedLocation?.id === location.id 
                          ? 'bg-blue-50 border-blue-300 shadow-sm' 
                          : 'bg-white hover:bg-gray-50 border-gray-200'
                      }`}
                      onClick={() => handleLocationSelect(location)}
                    >
                      <div className="flex items-start gap-3">
                        <div 
                          className="p-2 rounded-full"
                          style={{ backgroundColor: `${location.color}20`, color: location.color }}
                        >
                          <location.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 truncate">
                            {location.name}
                          </h4>
                          <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                            {location.description}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge 
                              variant="outline" 
                              className="text-xs"
                              style={{ borderColor: location.color, color: location.color }}
                            >
                              {location.category.replace('-', ' ')}
                            </Badge>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-xs text-blue-600 hover:text-blue-800"
                              onClick={(e) => {
                                e.stopPropagation();
                                getDirections(location);
                              }}
                            >
                              <ExternalLink className="w-3 h-3 mr-1" />
                              Arah
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {filteredLocations.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <MapPin className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p>Tidak ada lokasi yang ditemukan</p>
                    <p className="text-sm">Coba ubah filter atau kata kunci pencarian</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Interactive Map */}
          <div className="lg:col-span-8">
            <Card className="bg-white shadow-xl border-blue-100 overflow-hidden">
              <CardContent className="p-0">
                <div className="relative">
                  <iframe
                    src={getMyMapsEmbedUrl()}
                    className="w-full border-0"
                    style={{ height: '450px', borderRadius: '16px' }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Universitas Sriwijaya Campus Map"
                  />
                  
                  {/* Selected Location Overlay */}
                  {selectedLocation && (
                    <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-blue-100">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <selectedLocation.icon 
                              className="w-5 h-5" 
                              style={{ color: selectedLocation.color }} 
                            />
                            <h4 className="font-semibold text-gray-900">
                              {selectedLocation.name}
                            </h4>
                            <Badge 
                              variant="outline"
                              style={{ borderColor: selectedLocation.color, color: selectedLocation.color }}
                            >
                              {selectedLocation.category.replace('-', ' ')}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            {selectedLocation.description}
                          </p>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => getDirections(selectedLocation)}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <ExternalLink className="w-4 h-4 mr-1" />
                              Petunjuk Arah
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Info Footer */}
        <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-100">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-gray-500">
              Universitas Sriwijaya - Kampus Indralaya | Jl. Raya Palembang-Prabumulih KM. 32, Indralaya, Ogan Ilir
            </p>
            <div className="flex justify-center gap-4 mt-3 text-xs text-gray-500">
              <span>📚 {campusLocations.filter(l => l.category === 'fakultas').length} Fakultas</span>
              <span>🏢 {campusLocations.filter(l => l.category === 'fasilitas').length} Fasilitas</span>
              <span>👥 {campusLocations.filter(l => l.category === 'area-mahasiswa').length} Area Mahasiswa</span>
              <span>🔧 {campusLocations.filter(l => l.category === 'layanan').length} Layanan</span>
              <span>🛒 {campusLocations.filter(l => l.category === 'komersial').length} Komersial</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}