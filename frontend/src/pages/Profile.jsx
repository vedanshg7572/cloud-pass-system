import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { User, CheckCircle2, AlertTriangle, UploadCloud, Eye } from 'lucide-react';

export const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);

  const [name, setName] = useState(user?.name || '');
  const [avatarPreview, setAvatarPreview] = useState(user?.profileAvatar || '');
  const [docPreview, setDocPreview] = useState(user?.verificationDoc || '');
  const [loading, setLoading] = useState(false);

  // File to base64 converter helper
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (limit to 2MB on client side)
      if (file.size > 2 * 1024 * 1024) {
        alert('Avatar image exceeds 2MB limit.');
        return;
      }
      const base64 = await convertToBase64(file);
      setAvatarPreview(base64);
    }
  };

  const handleDocChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (limit to 3MB)
      if (file.size > 3 * 1024 * 1024) {
        alert('Verification document exceeds 3MB limit.');
        return;
      }
      const base64 = await convertToBase64(file);
      setDocPreview(base64);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {};
    if (name !== user.name) payload.name = name;
    if (avatarPreview && avatarPreview.startsWith('data:image')) payload.profileAvatar = avatarPreview;
    if (docPreview && docPreview.startsWith('data:')) payload.verificationDoc = docPreview;

    const result = await updateProfile(payload);
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-6 text-left max-w-2xl mx-auto">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Profile Settings
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Modify your personal information, profile photo, and upload proof documents.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 shadow-sm flex flex-col gap-6">
        {/* Avatar Uploader UI */}
        <div className="flex flex-col sm:flex-row items-center gap-6 border-b border-slate-100 dark:border-slate-800 pb-6">
          <div className="relative group">
            <img
              src={avatarPreview || 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg'}
              alt="Avatar Profile"
              className="w-20 h-20 rounded-2xl object-cover border border-slate-200 dark:border-slate-800 shadow-sm"
            />
            <label className="absolute inset-0 rounded-2xl bg-black/40 text-white flex items-center justify-center text-xxs font-bold opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              Change
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1">
            <span className="font-bold text-sm text-slate-800 dark:text-slate-100">{user?.name}</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">{user?.email}</span>
            <div className="flex gap-2 mt-1">
              <span className="bg-indigo-50 text-indigo-750 border border-indigo-150 px-2 py-0.5 rounded text-xxs font-bold dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/50 uppercase">
                Role: {user?.role}
              </span>
              <span className={`px-2 py-0.5 rounded text-xxs font-bold uppercase border flex items-center gap-1 ${
                user?.isVerified 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-150 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50' 
                  : 'bg-amber-50 text-amber-700 border-amber-150 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50'
              }`}>
                {user?.isVerified ? <CheckCircle2 className="w-3 h-3 text-emerald-500" /> : <AlertTriangle className="w-3 h-3 text-amber-500" />}
                {user?.isVerified ? 'Profile Verified' : 'Unverified Account'}
              </span>
            </div>
          </div>
        </div>

        {/* Input Details */}
        <Input
          label="Profile Display Name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="John Doe"
          required
        />

        {/* ID Document Uploader UI (Only displayed for Passenger accounts) */}
        {user?.role === 'passenger' && (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Identity Verification Document
            </label>
            <p className="text-xxs text-slate-400 leading-normal mb-1">
              Upload a snapshot of your student card, passport, or utility proof to authorize pass issuances.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Uploader Box */}
              <label className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-2 cursor-pointer bg-slate-50/50 dark:bg-slate-900/10 hover:bg-indigo-50/10 dark:hover:bg-indigo-950/10 transition-all">
                <UploadCloud className="w-6 h-6 text-slate-400" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-350">
                  Select Document Image
                </span>
                <span className="text-xxs text-slate-400">
                  PNG, JPG up to 3MB
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleDocChange}
                  className="hidden"
                />
              </label>

              {/* Preview Box */}
              <div className="border border-slate-150 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-center bg-slate-50 dark:bg-slate-950 min-h-[140px] relative overflow-hidden">
                {docPreview ? (
                  <>
                    <img
                      src={docPreview}
                      alt="Uploaded identity verification proof"
                      className="max-w-full max-h-[140px] object-contain rounded-lg"
                    />
                    <a
                      href={docPreview}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/85"
                      title="Inspect Document"
                    >
                      <Eye className="w-4 h-4" />
                    </a>
                  </>
                ) : (
                  <span className="text-xxs text-slate-400">No identity document selected.</span>
                )}
              </div>
            </div>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={name === user?.name && avatarPreview === user?.profileAvatar && docPreview === user?.verificationDoc}
          className="w-full mt-2"
        >
          Save Changes
        </Button>
      </form>
    </div>
  );
};

export default Profile;
