import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Calendar, 
  FileText, 
  Plus, 
  Activity, 
  Pill, 
  Stethoscope, 
  ShieldCheck,
  Clock,
  X,
  PlusCircle,
  MoreVertical,
  Trash2
} from 'lucide-react';
import axios from 'axios';

export default function PetDetails() {
  const { petId } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState(null);
  const [records, setRecords] = useState([]);
  const [showAddRecordModal, setShowAddRecordModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newRecord, setNewRecord] = useState({
    title: '',
    type: 'Checkup',
    description: '',
    date: new Date().toISOString().split('T')[0],
    attachments: []
  });

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchPetDetails();
    fetchMedicalRecords();
  }, [petId]);

  const fetchPetDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/pets/${petId}`);
      setPet(response.data);
    } catch (error) {
      console.error('Error fetching pet:', error);
    }
  };

  const fetchMedicalRecords = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/medical-records/pet/${petId}`);
      setRecords(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching records:', error);
      setLoading(false);
    }
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/medical-records', { 
        ...newRecord, 
        petId, 
        vetId: user.role === 'vet' ? user.id : undefined 
      });
      setShowAddRecordModal(false);
      setNewRecord({
        title: '',
        type: 'Checkup',
        description: '',
        date: new Date().toISOString().split('T')[0],
        attachments: []
      });
      fetchMedicalRecords();
    } catch (error) {
      console.error('Error adding record:', error);
    }
  };

  const deleteRecord = async (id) => {
    if (window.confirm('Remove this medical record?')) {
      try {
        await axios.delete(`http://localhost:5000/api/medical-records/${id}`);
        fetchMedicalRecords();
      } catch (error) {
        console.error('Error deleting record:', error);
      }
    }
  };

  if (loading || !pet) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Vaccination': return <ShieldCheck className="text-emerald-500" />;
      case 'Surgery': return <Activity className="text-rose-500" />;
      case 'Treatment': return <Pill className="text-blue-500" />;
      case 'Checkup': return <Stethoscope className="text-primary-500" />;
      default: return <FileText className="text-slate-500" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate('/my-pets')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold mb-8 transition-colors"
      >
        <ChevronLeft size={20} />
        Back to All Animals
      </button>

      {/* Pet Header Card */}
      <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm mb-12 flex flex-col md:flex-row gap-10 items-center">
        <div className="w-40 h-40 rounded-[2rem] bg-slate-100 overflow-hidden ring-8 ring-slate-50 shrink-0">
          {pet.image ? (
            <img src={pet.image} alt={pet.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300">
               <Activity size={48} />
            </div>
          )}
        </div>
        <div className="flex-grow text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
             <h1 className="text-4xl font-extrabold text-slate-900 leading-tight">{pet.name}</h1>
             <span className="bg-primary-50 text-primary-600 px-4 py-1 rounded-full text-sm font-bold w-fit mx-auto md:mx-0">
               {pet.species} • {pet.breed}
             </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Age</p>
              <p className="text-slate-900 font-bold text-lg">{pet.age || 'N/A'} Years</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Gender</p>
              <p className="text-slate-900 font-bold text-lg">{pet.gender || 'N/A'}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Registered</p>
              <p className="text-slate-900 font-bold text-lg">{new Date(pet.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
               <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-1">Status</p>
               <p className="text-emerald-600 font-bold text-lg flex items-center gap-1">
                 <div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Healthy
               </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Medical History Timeline</h2>
        <button 
           onClick={() => setShowAddRecordModal(true)}
           className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:shadow-lg transition-all"
        >
          <Plus size={18} />
          Add Record
        </button>
      </div>

      {/* Timeline */}
      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-slate-100">
        {records.length === 0 ? (
          <div className="bg-slate-50/50 rounded-3xl p-12 text-center border-2 border-dashed border-slate-100">
            <Clock className="mx-auto text-slate-300 mb-4" size={40} />
            <p className="text-slate-500 font-medium">No medical records found for this animal.</p>
          </div>
        ) : (
          records.map((record, index) => (
            <div key={record._id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${index * 100}ms` }}>
              {/* Icon Dot */}
              <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-white shadow-md text-emerald-500 z-10 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                {getTypeIcon(record.type)}
              </div>
              
              {/* Content Card */}
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-400 flex items-center gap-1">
                      <Calendar size={14} />
                      {new Date(record.date).toLocaleDateString()}
                    </span>
                    <span className={`text-[10px] uppercase tracking-widest font-extrabold px-2 py-0.5 rounded-md ${
                      record.type === 'Vaccination' ? 'bg-emerald-50 text-emerald-600' :
                      record.type === 'Surgery' ? 'bg-rose-50 text-rose-600' :
                      record.type === 'Treatment' ? 'bg-blue-50 text-blue-600' :
                      'bg-slate-50 text-slate-600'
                    }`}>
                      {record.type}
                    </span>
                  </div>
                  <button 
                    onClick={() => deleteRecord(record._id)}
                    className="text-slate-300 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{record.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">{record.description}</p>
                
                {record.vetId && (
                  <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xs font-bold">
                      {record.vetId.name[0]}
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Verified Veterinarian</p>
                      <p className="text-xs font-bold text-slate-700">Dr. {record.vetId.name}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Record Modal */}
      {showAddRecordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddRecordModal(false)}></div>
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg relative z-10 shadow-2xl overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-900">Add Medical Record</h2>
              <button onClick={() => setShowAddRecordModal(false)} className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-50 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddRecord} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Record Title</label>
                <input
                  required
                  type="text"
                  value={newRecord.title}
                  onChange={(e) => setNewRecord({...newRecord, title: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                  placeholder="e.g. Annual Rabies Booster"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Record Type</label>
                  <select
                    required
                    value={newRecord.type}
                    onChange={(e) => setNewRecord({...newRecord, type: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                  >
                    <option value="Checkup">Checkup</option>
                    <option value="Vaccination">Vaccination</option>
                    <option value="Surgery">Surgery</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Date</label>
                  <input
                    required
                    type="date"
                    value={newRecord.date}
                    onChange={(e) => setNewRecord({...newRecord, date: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Notes / Description</label>
                <textarea
                  rows="4"
                  value={newRecord.description}
                  onChange={(e) => setNewRecord({...newRecord, description: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium resize-none"
                  placeholder="Details about the procedure, results, or findings..."
                ></textarea>
              </div>
              <button 
                type="submit"
                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary-100"
              >
                Add to History
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
