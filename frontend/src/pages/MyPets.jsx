import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, PawPrint, ChevronRight, Activity, Trash2, X, Upload } from 'lucide-react';
import axios from 'axios';

export default function MyPets() {
  const [pets, setPets] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newPet, setNewPet] = useState({
    name: '',
    species: '',
    breed: '',
    age: '',
    gender: '',
    image: ''
  });
  
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/pets/owner/${user.id}`);
      setPets(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching pets:', error);
      setLoading(false);
    }
  };

  const handleAddPet = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/pets', { ...newPet, ownerId: user.id });
      setShowAddModal(false);
      setNewPet({ name: '', species: '', breed: '', age: '', gender: '', image: '' });
      fetchPets();
    } catch (error) {
      console.error('Error adding pet:', error);
    }
  };

  const handleDeletePet = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to remove this pet?')) {
      try {
        await axios.delete(`http://localhost:5000/api/pets/${id}`);
        fetchPets();
      } catch (error) {
        console.error('Error deleting pet:', error);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">My Pets & Livestock</h1>
          <p className="text-slate-500 mt-2 text-lg">Manage your animals and their medical records in one place.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary-200 hover:-translate-y-0.5 active:translate-y-0"
        >
          <Plus size={20} />
          Add New Animal
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : pets.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-16 text-center border-2 border-dashed border-slate-200">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
            <PawPrint size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">No animals registered yet</h2>
          <p className="text-slate-500 max-w-sm mx-auto mb-8">Start by adding your first pet or livestock to track their vaccinations and health history.</p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="text-primary-600 font-bold hover:underline"
          >
            Add your first animal &rarr;
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pets.map((pet) => (
            <div 
              key={pet._id}
              onClick={() => navigate(`/pets/${pet._id}`)}
              className="group bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer relative"
            >
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                {pet.image ? (
                  <img src={pet.image} alt={pet.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <PawPrint size={64} />
                  </div>
                )}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={(e) => handleDeletePet(pet._id, e)}
                    className="bg-white/90 backdrop-blur p-2 rounded-xl text-rose-500 hover:bg-rose-500 hover:text-white transition-colors shadow-sm"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">{pet.name}</h3>
                    <p className="text-slate-500 font-medium">{pet.species} • {pet.breed || 'Unknown Breed'}</p>
                  </div>
                  <div className="bg-primary-50 text-primary-600 px-3 py-1 rounded-full text-sm font-bold">
                    {pet.age || '?'} yrs
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-primary-600 font-bold text-sm mt-6">
                  <span>View Medical History</span>
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Pet Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg relative z-10 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">Add New Animal</h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-50 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddPet} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Animal Name</label>
                  <input
                    required
                    type="text"
                    value={newPet.name}
                    onChange={(e) => setNewPet({...newPet, name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                    placeholder="e.g. Bella"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Species</label>
                  <select
                    required
                    value={newPet.species}
                    onChange={(e) => setNewPet({...newPet, species: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                  >
                    <option value="">Select</option>
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Cow">Cow</option>
                    <option value="Goat">Goat</option>
                    <option value="Sheep">Sheep</option>
                    <option value="Horse">Horse</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Breed</label>
                  <input
                    type="text"
                    value={newPet.breed}
                    onChange={(e) => setNewPet({...newPet, breed: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                    placeholder="e.g. Golden Retriever"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Age (years)</label>
                  <input
                    type="number"
                    value={newPet.age}
                    onChange={(e) => setNewPet({...newPet, age: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Gender</label>
                  <select
                    value={newPet.gender}
                    onChange={(e) => setNewPet({...newPet, gender: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Image URL (Optional)</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={newPet.image}
                      onChange={(e) => setNewPet({...newPet, image: e.target.value})}
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                      placeholder="https://images.unsplash.com/..."
                    />
                    <Upload className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  </div>
                </div>
              </div>
              <button 
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary-100 mt-4"
              >
                Register Animal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
